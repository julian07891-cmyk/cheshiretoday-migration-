"""Offline tests of actual geographical assessment code. No app startup or AI/network."""
import ast
import asyncio
from copy import deepcopy
from datetime import datetime, timezone
import hashlib
import json
import logging
import os
from pathlib import Path
import socket
from types import SimpleNamespace

from fastapi import HTTPException
from pydantic import BaseModel, Field, ValidationError
import pytest

from backend.app import perplexity_service as geo
from backend.app.rss_service import RSSService

ROOT = Path(__file__).resolve().parents[1]


def article(label='Astbury'):
    return dict(title=f'A development in {label}', summary=f'The project is in {label}.',
                content=f'The complete final report concerns {label}. The publisher is in Chester.',
                source_url='https://example.test/source', category='Local News')


def suggestion(label='Astbury', kind='place'):
    return dict(outcome='suggested', suggestion=dict(kind=kind, label=label),
                support=[dict(basis='article', quote=f'The project is in {label}.', source_url='')],
                incidental_locations=['Chester'], limitations=['Publisher source completeness is unknown.'])


@pytest.fixture(autouse=True)
def offline(monkeypatch):
    def forbidden(*_a, **_k):
        pytest.fail('Network forbidden in geography tests')
    for name in ('connect', 'connect_ex'):
        monkeypatch.setattr(socket.socket, name, forbidden)
    monkeypatch.setattr(socket, 'create_connection', forbidden)
    monkeypatch.setenv('OPENAI_API_KEY', 'inert-not-a-real-key')
    monkeypatch.setenv('PERPLEXITY_ENABLED', 'true')
    monkeypatch.setenv('PERPLEXITY_API_KEY', 'inert-not-a-real-key')


@pytest.fixture
def runtime():
    tree = ast.parse((ROOT / 'backend/server.py').read_text())
    names = {'run_openai_article_review', 'ArticleReviewPreview', 'admin_ai_review_preview',
             'get_article', 'apply_primary_location_transition', 'article_edit_revision',
             'article_snapshot_filter', 'attach_generated_geography'}
    constants = {'ARTICLE_EDIT_SNAPSHOT_FIELDS', '_PRIMARY_LOCATION_OMITTED'}
    nodes = [deepcopy(n) for n in tree.body if getattr(n, 'name', '') in names or
             isinstance(n, ast.Assign) and any(isinstance(t, ast.Name) and t.id in constants for t in n.targets)]
    for n in nodes:
        if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            n.decorator_list = []
    ns = dict(BaseModel=BaseModel, Field=Field, asyncio=asyncio, os=os, json=json,
              hashlib=hashlib, datetime=datetime, timezone=timezone, HTTPException=HTTPException,
              Depends=lambda _: None, get_admin_auth=lambda: False, logging=logging,
              GEOGRAPHY_PROMPT=geo.GEOGRAPHY_PROMPT,
              validate_geography_assessment=geo.validate_geography_assessment,
              bind_geography_assessment=geo.bind_geography_assessment)
    exec(compile(ast.Module(body=nodes, type_ignores=[]), 'actual-geography-runtime', 'exec'), ns)
    return ns


@pytest.mark.parametrize('label,kind', [('Astbury', 'place'), ('Alsager', 'place'), ('Nantwich', 'place'), ('Cheshire-wide', 'countywide')])
def test_established_acceptance_fixtures_are_unconfirmed_and_content_bound(label, kind):
    source = article(label)
    assessment = geo.validate_geography_assessment(suggestion(label, kind), source, model='inert')
    assert assessment['suggestion'] == dict(kind=kind, label=label)
    assert assessment['metadata']['content_digest'] == geo.geography_digest(source)
    assert assessment['metadata']['coverage']['publisher_completeness'] == 'unknown'
    assert assessment['metadata']['coverage']['source'] == 'url_reference_only'
    assert 'confirmation' not in json.dumps(assessment) and 'priority_location' not in assessment


@pytest.mark.parametrize('raw', [None, [], 'Astbury', {}, {**suggestion(), 'outcome': []},
    {**suggestion(), 'confirmation': 'manual'}, {**suggestion(), 'suggestion': {'kind': [], 'label': 'A'}},
    {**suggestion(), 'suggestion': {'kind': 'place', 'label': '<b>Astbury</b>'}},
    {**suggestion(), 'support': [{'basis': 'article', 'quote': 'Fabricated evidence', 'source_url': ''}]},
    {**suggestion(), 'incidental_locations': ['x'] * 5}])
def test_malformed_or_unsupported_metadata_fails_closed(raw):
    assert geo.validate_geography_assessment(raw, article(), model='inert')['suggestion'] is None


@pytest.mark.parametrize('flag', ['input_truncated', 'output_truncated'])
def test_partial_article_cannot_offer_applicable_suggestion(flag):
    result = geo.validate_geography_assessment(suggestion(), article(), model='inert', **{flag: True})
    assert result['suggestion'] is None
    assert result['metadata']['coverage'][flag] is True


@pytest.mark.parametrize('outcome', ['uncertain', 'conflict', 'unavailable'])
def test_uncertain_evidence_does_not_become_generic_cheshire(outcome):
    raw = dict(outcome=outcome, suggestion=None, support=[], incidental_locations=[], limitations=['Conflicting source evidence.'])
    assert geo.validate_geography_assessment(raw, article(), model='inert')['suggestion'] is None


def test_source_excerpts_need_available_text_and_known_reference():
    raw = suggestion()
    raw['support'] = [dict(basis='source', quote='The site is in Astbury.', source_url=article()['source_url'])]
    assert geo.validate_geography_assessment(raw, article(), model='inert')['suggestion'] is None
    result = geo.validate_geography_assessment(raw, article(), model='inert',
        source_text='The site is in Astbury.', source_urls=[article()['source_url']], source_truncated=True)
    assert result['suggestion']['label'] == 'Astbury'
    assert result['metadata']['coverage']['source_truncated'] is True
    assert result['metadata']['coverage']['publisher_completeness'] == 'unknown'


def test_final_binding_allows_excerpts_but_not_new_or_changed_evidence():
    before = article()
    assessment = geo.validate_geography_assessment(suggestion(), before, model='inert')
    final = {**before, 'summary': 'The project is in Astbury.'}
    assert geo.bind_geography_assessment(assessment, before, final)['suggestion']['label'] == 'Astbury'
    for key in ('title', 'summary', 'content', 'source_url'):
        result = geo.bind_geography_assessment(assessment, before, {**before, key: 'New contradictory text'})
        assert result['suggestion'] is None
        assert result['metadata']['coverage']['article'] == 'changed_after_assessment'


def test_suffix_missing_invalid_and_truncated_never_discards_valid_article():
    body = article()['content']
    for suffix in ('', geo.GEOGRAPHY_MARKER + '{', geo.GEOGRAPHY_MARKER + 'not JSON'):
        assert geo.split_geography_suffix(body + suffix)[0] == body
    assert geo.split_geography_suffix(body + geo.GEOGRAPHY_MARKER + json.dumps(suggestion()) + '</GEOGRAPHY_ASSESSMENT>')[1] == suggestion()
    for length in range(2, len(geo.GEOGRAPHY_MARKER)):
        assert geo.split_geography_suffix(body + geo.GEOGRAPHY_MARKER[:length])[0] == body
    assert geo.split_geography_suffix(body + geo.GEOGRAPHY_MARKER + '[' * 2000 + '0' + ']' * 2000)[0] == body
    for length in range(1, len(geo.GEOGRAPHY_MARKER)):
        assert geo.split_geography_suffix(geo.GEOGRAPHY_MARKER.lstrip('\n')[:length])[0] == ''
    assert geo.split_geography_suffix(geo.GEOGRAPHY_MARKER.lstrip('\n') + json.dumps(suggestion()))[0] == ''


def test_empty_normalised_quotes_and_url_only_locations_are_not_evidence():
    for quote in ('[1]', article()['source_url']):
        raw = suggestion(); raw['support'][0]['quote'] = quote
        assert geo.validate_geography_assessment(raw, article(), model='inert')['suggestion'] is None


def test_publisher_extract_cannot_be_attributed_to_another_research_url():
    raw = suggestion(); raw['support'] = [dict(basis='source', quote='The site is in Astbury.', source_url='https://other.test')]
    result = geo.validate_geography_assessment(raw, article(), model='inert', source_text='The site is in Astbury.', source_urls=[article()['source_url'], 'https://other.test'])
    assert result['suggestion'] is None


def test_removed_summary_evidence_cannot_survive_final_binding():
    before = {**article(), 'summary': 'Introduction. The project is in Astbury.'}
    assessment = geo.validate_geography_assessment(suggestion(), before, model='inert')
    assert assessment['suggestion'] is not None
    assert geo.bind_geography_assessment(assessment, before, {**before, 'summary': 'Introduction.'})['suggestion'] is None


def test_unknown_provider_completion_is_not_claimed_complete():
    result = geo.validate_geography_assessment(suggestion(), article(), model='inert', output_completion_known=False)
    assert result['suggestion'] is None
    assert result['metadata']['coverage']['article'] == 'partial'
    assert result['metadata']['coverage']['output_truncated'] is None


def test_content_update_clears_concurrent_assessment_even_if_absent_from_read_snapshot(runtime):
    existing = article()
    update = {'content': 'A later final version'}
    runtime['apply_primary_location_transition'](existing, update)
    assert update['geography_assessment'] is None


def provider_reply(text, finish='stop'):
    return SimpleNamespace(status_code=200, json=lambda: {'choices': [{'message': {'content': text}, 'finish_reason': finish}]})


@pytest.mark.parametrize('metadata', [json.dumps(suggestion()), '{"outcome":', 'not JSON', ''])
def test_automatic_metadata_does_not_add_calls_retries_or_change_article(monkeypatch, metadata):
    calls = []
    text = article()['content'] + (geo.GEOGRAPHY_MARKER + metadata if metadata else '')
    class Client:
        async def __aenter__(self): return self
        async def __aexit__(self, *_): return False
        async def post(self, _url, **kwargs):
            calls.append(kwargs['json'])
            return provider_reply(text)
    monkeypatch.setattr(geo.httpx, 'AsyncClient', Client)
    monkeypatch.setattr(geo, 'ai_call_allowed', lambda *_: True)
    result = asyncio.run(geo.PerplexityService().generate_article_content_with_evidence(
        title=article()['title'], summary=article()['summary'], source='Inert', source_url=article()['source_url']))
    assert result.content == article()['content']
    assert len(calls) == 1 and calls[0]['max_tokens'] == 2000 and calls[0]['model'] == 'sonar'
    assert result.geography_assessment is not None
    assert 'Never shorten or truncate reporting' in calls[0]['messages'][0]['content']


def install_openai(runtime, raw, calls):
    class OpenAI:
        def __init__(self, **_): self.chat = SimpleNamespace(completions=self)
        def create(self, **kwargs):
            calls.append(kwargs)
            return SimpleNamespace(choices=[SimpleNamespace(message=SimpleNamespace(content=json.dumps(raw)), finish_reason='stop')])
    runtime['OpenAI'] = OpenAI


def test_explicit_preview_uses_complete_editor_text_without_db_or_rewriting(runtime):
    current = article()
    current['content'] = 'Full earlier content. ' * 300 + 'The actual development is in Astbury.'
    calls = []
    install_openai(runtime, {'editor_notes': 'Inert review', 'geography_assessment': suggestion()}, calls)
    before = deepcopy(current)
    result = asyncio.run(runtime['admin_ai_review_preview'](runtime['ArticleReviewPreview'](**current), authorized=True))
    assert current == before and result['preview'] is True and len(calls) == 1
    payload = json.loads(calls[0]['messages'][1]['content'].split('\n', 1)[1])
    assert payload['content'] == current['content']
    assert result['review']['geography_assessment']['metadata']['content_digest'] == geo.geography_digest(current)


@pytest.mark.parametrize('field,limit', [('content', 9000), ('summary', 1200), ('title', 500), ('source_url', 4096)])
def test_preview_overbudget_rejects_before_ai_call(runtime, field, limit):
    calls = []
    install_openai(runtime, {}, calls)
    with pytest.raises(ValidationError):
        runtime['ArticleReviewPreview'](**{**article(), field: 'x' * (limit + 1)})
    assert calls == []


def test_saved_review_records_its_existing_truncation_honestly(runtime):
    calls = []
    install_openai(runtime, {'geography_assessment': suggestion()}, calls)
    current = {**article(), 'content': 'x' * 9000 + 'Astbury is only at the end.'}
    result = asyncio.run(runtime['run_openai_article_review'](current))
    assert result['geography_assessment']['suggestion'] is None
    assert result['geography_assessment']['metadata']['coverage']['input_truncated'] is True
    assert len(calls) == 1


@pytest.mark.parametrize('manual', [None, {'kind': 'place', 'label': 'Astbury', 'confirmation': 'manual', 'status': 'confirmed'}])
def test_unrelated_saves_preserve_but_rewrites_invalidate_assessment_and_manual_intent(runtime, manual):
    existing = {**article(), 'primary_location': manual,
                'geography_assessment': geo.validate_geography_assessment(suggestion(), article(), model='inert'),
                'location': 'macclesfield', 'priority_location': 'macclesfield', 'tags': ['Macclesfield']}
    unrelated = {'category': 'Finance'}
    runtime['apply_primary_location_transition'](existing, unrelated)
    assert 'primary_location' not in unrelated and 'geography_assessment' not in unrelated
    update = {'content': 'Rewritten final article'}
    runtime['apply_primary_location_transition'](existing, update)
    assert update['geography_assessment'] is None
    if manual: assert update['primary_location']['status'] == 'needs_review'
    assert existing['location'] == existing['priority_location'] == 'macclesfield'


def test_public_detail_never_exposes_assessment_or_nested_review_evidence(runtime):
    async def find(_):
        return {**article(), 'id': 'inert', 'geography_assessment': suggestion(),
                'ai_review_result': {'geography_assessment': suggestion(), 'risk_level': 'low'}}
    runtime['_find_article_by_any_id'] = find
    result = asyncio.run(runtime['get_article']('inert'))
    assert 'geography_assessment' not in result
    assert 'geography_assessment' not in result['ai_review_result']


def test_preview_route_has_auth_and_no_persistence():
    tree = ast.parse((ROOT / 'backend/server.py').read_text())
    endpoint = next(n for n in tree.body if getattr(n, 'name', '') == 'admin_ai_review_preview')
    assert 'Depends(get_admin_auth)' in ast.unparse(endpoint)
    assert '/admin/articles/ai-review-preview' in ast.unparse(endpoint)
    assert 'db.' not in ast.unparse(endpoint)


def test_legacy_rss_cap_and_model_remain_unchanged_and_partial_coverage_is_explicit():
    service = RSSService('inert')
    calls = []
    def post(_url, **kwargs):
        calls.append(kwargs['json'])
        return provider_reply('HEADLINE: A development in Astbury\nCONTENT: The project is in Astbury.' + geo.GEOGRAPHY_MARKER + json.dumps(suggestion()))
    service.session.post = post
    result = service.summarize_with_perplexity('A title', 'x' * 2001, source_url='https://example.test/source')
    assert result['content'] == 'The project is in Astbury.'
    assert result['geography_assessment']['suggestion'] is None
    assert result['geography_assessment']['metadata']['coverage']['input_truncated'] is True
    assert len(calls) == 1 and calls[0]['max_tokens'] == 1000
    assert calls[0]['model'] == 'llama-3.1-sonar-small-128k-online'
