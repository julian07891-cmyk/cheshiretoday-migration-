"""Offline tests of actual production functions; no app startup or network."""
import ast
import asyncio
from copy import deepcopy
from datetime import datetime, timezone
import hashlib
import json
import logging
from pathlib import Path
from types import SimpleNamespace
from typing import List, Optional, Literal
import unicodedata
import uuid
import sys
import subprocess

from bson import ObjectId
from fastapi import HTTPException
from pydantic import BaseModel, Field, StrictBool, field_validator, ValidationError
import pytest

ROOT = Path(__file__).resolve().parents[1]
CONFIRMED = dict(kind='place', label='Astbury', confirmation='manual', status='confirmed')


@pytest.fixture
def runtime(monkeypatch):
    monkeypatch.setattr('socket.socket.connect', lambda *_: pytest.fail('Network forbidden'))
    monkeypatch.setitem(sys.modules, 'app.news_feed_service', SimpleNamespace(get_article_priority_location=lambda *_: 'macclesfield'))
    tree = ast.parse((ROOT / 'backend/server.py').read_text())
    names = {'PrimaryLocationConfirmation', 'ArticleImageDimensions', 'ManualArticleCreate',
             'article_edit_revision', 'article_snapshot_filter', 'apply_primary_location_transition',
             'persist_article_content_update', 'matching_article_image_dimensions',
             'create_manual_article', 'update_article', '_article_matches_public_location_hub',
             '_article_matches_public_category_hub'}
    constants = {'ARTICLE_EDIT_SNAPSHOT_FIELDS', '_PRIMARY_LOCATION_OMITTED', 'PUBLIC_LOCATION_HUBS'}
    nodes = [deepcopy(n) for n in tree.body if getattr(n, 'name', '') in names or
             isinstance(n, ast.Assign) and any(isinstance(t, ast.Name) and t.id in constants for t in n.targets)]
    for node in nodes:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            node.decorator_list = []
    ns = dict(BaseModel=BaseModel, Field=Field, Optional=Optional, List=List, Literal=Literal,
              StrictBool=StrictBool, field_validator=field_validator, unicodedata=unicodedata,
              datetime=datetime, timezone=timezone, uuid=uuid, ObjectId=ObjectId, json=json,
              hashlib=hashlib, HTTPException=HTTPException, logger=logging.getLogger('location-test'),
              Depends=lambda _: None, get_admin_auth=lambda: False,
              normalise_manual_article_location=lambda v: v,
              resolve_manual_article_image=lambda image, _: image,
              find_local_location_review_reason=lambda *_: '', find_ai_manual_review_hits=lambda *_: [],
              build_manual_review_editorial_metadata=lambda _: {})
    exec(compile(ast.Module(body=nodes, type_ignores=[]), 'production-location', 'exec'), ns)
    return ns


def stored(**updates):
    return dict(_id=ObjectId('000000000000000000000001'), id='fixture', title='Verified story',
                summary='Introduction.', content='Complete verified content.', source_url='https://example.test/source',
                category='Local News', image='', source='Official source', author='Cheshire Today',
                location='macclesfield', priority_location='macclesfield', tags=['Macclesfield', 'Source'],
                scope='cheshire', force_live=True, publishedDate='2026-12-02T10:00:00Z', **updates)


def matches(document, query):
    if '$and' in query:
        return all(matches(document, part) for part in query['$and'])
    for key, value in query.items():
        if isinstance(value, dict) and '$exists' in value:
            if (key in document) != value['$exists']: return False
            if '$eq' in value and document.get(key) != value['$eq']: return False
        elif document.get(key) != value: return False
    return True


class Articles:
    def __init__(self, existing):
        self.current, self.inserted, self.operation, self.race = deepcopy(existing), None, None, None
    async def find_one(self, query):
        return deepcopy(self.current) if self.current and matches(self.current, query) else None
    async def insert_one(self, article):
        article['_id'] = ObjectId('000000000000000000000002')
        self.inserted = deepcopy(article)
        return SimpleNamespace(inserted_id=article['_id'])
    async def update_one(self, query, operation):
        if self.race: self.current.update(self.race)
        self.operation = deepcopy((query, operation))
        matched = matches(self.current, query)
        if matched:
            self.current.update(deepcopy(operation.get('$set', {})))
            for key in operation.get('$unset', {}): self.current.pop(key, None)
        return SimpleNamespace(matched_count=int(matched), modified_count=int(matched))


def payload(runtime, existing, **changes):
    values = {key: existing[key] for key in ('title', 'summary', 'content', 'category', 'image', 'source', 'source_url', 'tags')}
    values['expected_revision'] = runtime['article_edit_revision'](existing)
    values.update(changes)
    return runtime['ManualArticleCreate'](**values)


def update(runtime, existing, **changes):
    collection = Articles(existing)
    runtime['db'] = SimpleNamespace(articles=collection)
    result = asyncio.run(runtime['update_article']('fixture', payload(runtime, existing, **changes), authorized=True))
    return collection, result


@pytest.mark.parametrize('label,kind', [('Astbury', 'place'), ('Alsager', 'place'), ('Nantwich', 'place'), ('Cheshire-wide', 'countywide'), ('UK', 'national'), ('Alsager and Nantwich', 'multiple')])
def test_confirmed_places_never_change_routing_or_hubs(runtime, label, kind):
    existing = stored()
    collection, result = update(runtime, existing, primary_location=dict(kind=kind, label=label, confirm=True))
    assert collection.current['primary_location'] == dict(kind=kind, label=label, confirmation='manual', status='confirmed')
    for field in ('location', 'priority_location', 'tags', 'publishedDate', 'category', 'image', 'force_live'):
        assert collection.current[field] == existing[field]
    for hub in runtime['PUBLIC_LOCATION_HUBS']:
        assert runtime['_article_matches_public_location_hub'](existing, hub) == runtime['_article_matches_public_location_hub'](collection.current, hub)
    assert result['article']['admin_edit_revision'] == runtime['article_edit_revision'](collection.current)
    assert 'expected_revision' not in collection.current and 'admin_edit_revision' not in collection.current


@pytest.mark.parametrize('primary', ['missing', None, CONFIRMED, {**CONFIRMED, 'status': 'needs_review'}])
def test_omitted_primary_and_routing_preserve_exact_values(runtime, primary):
    existing = stored()
    if primary != 'missing': existing['primary_location'] = deepcopy(primary)
    collection, _ = update(runtime, existing, author='Another editor')
    assert ('primary_location' in collection.current) == ('primary_location' in existing)
    assert collection.current.get('primary_location') == existing.get('primary_location')
    assert collection.current['location'] == 'macclesfield'


def test_null_deliberately_clears_without_clearing_routing(runtime):
    collection, _ = update(runtime, stored(primary_location=CONFIRMED), primary_location=None)
    assert collection.current['primary_location'] is None
    assert collection.current['location'] == 'macclesfield'


def test_explicit_routing_keeps_legacy_command_and_does_not_mutate_snapshot(runtime):
    existing = stored()
    collection, _ = update(runtime, existing, location='chester', tags=[])
    assert existing['tags'] == ['Macclesfield', 'Source']
    assert collection.current['location'] == collection.current['priority_location'] == 'chester'
    assert collection.current['tags'] == ['Macclesfield', 'Source', 'Chester']


@pytest.mark.parametrize('primary', ['missing', None, dict(kind='place', label='Astbury', confirm=True)])
def test_creation_preserves_optional_contract_without_persisting_revision(runtime, primary):
    collection = Articles(None); runtime['db'] = SimpleNamespace(articles=collection)
    values = dict(title='Full article title', content='Complete article body', category='Local News')
    if primary != 'missing': values['primary_location'] = primary
    result = asyncio.run(runtime['create_manual_article'](runtime['ManualArticleCreate'](**values), authorized=True))
    assert ('primary_location' in collection.inserted) == (primary != 'missing')
    if primary is None: assert collection.inserted['primary_location'] is None
    assert 'admin_edit_revision' not in collection.inserted
    assert len(result['article']['admin_edit_revision']) == 64


@pytest.mark.parametrize('field', ['title', 'summary', 'content', 'source_url'])
def test_final_evidence_change_invalidates_without_erasing(runtime, field):
    collection, _ = update(runtime, stored(primary_location=CONFIRMED), **{field: 'Changed evidence'})
    assert collection.current['primary_location'] == {**CONFIRMED, 'status': 'needs_review'}


def test_reconfirmation_belongs_to_final_content(runtime):
    collection, _ = update(runtime, stored(primary_location=CONFIRMED), content='New complete article.',
                           primary_location=dict(kind='place', label='Nantwich', confirm=True))
    assert collection.current['primary_location']['status'] == 'confirmed'
    assert collection.current['primary_location']['label'] == 'Nantwich'


@pytest.mark.parametrize('field', ['content', 'primary_location', 'location', 'tags', 'archived'])
def test_stale_editor_cannot_write(runtime, field):
    old = stored(primary_location=CONFIRMED)
    changed = deepcopy(old); changed[field] = None
    collection = Articles(changed); runtime['db'] = SimpleNamespace(articles=collection)
    with pytest.raises(HTTPException) as error:
        asyncio.run(runtime['update_article']('fixture', payload(runtime, old), authorized=True))
    assert error.value.status_code == 409 and collection.operation is None


def test_snapshot_condition_closes_read_write_race(runtime):
    old = stored(primary_location=CONFIRMED)
    collection = Articles(old); collection.race = {'content': 'Concurrent new content'}
    runtime['db'] = SimpleNamespace(articles=collection)
    with pytest.raises(HTTPException) as error:
        asyncio.run(runtime['update_article']('fixture', payload(runtime, old, primary_location=None), authorized=True))
    assert error.value.status_code == 409
    assert collection.current['primary_location'] == CONFIRMED


@pytest.mark.parametrize('value', ['', ' Astbury', 'Astbury ', '<b>Astbury</b>', 'A\nB', 'A\u200bB', 'X'*81])
def test_rejects_non_plain_bounded_labels(runtime, value):
    with pytest.raises(ValidationError):
        payload(runtime, stored(), primary_location=dict(kind='place', label=value, confirm=True))


@pytest.mark.parametrize('change', [{'confirm': False}, {'confirm': 'true'}, {'kind': 'inferred'}, {'status': 'confirmed'}])
def test_confirmation_not_manufactured_by_roundtrip(runtime, change):
    with pytest.raises(ValidationError):
        payload(runtime, stored(), primary_location={**dict(kind='place', label='Astbury', confirm=True), **change})


def test_maintenance_invalidates_atomically_and_rejects_races(runtime):
    old = stored(primary_location=CONFIRMED)
    collection = Articles(old); runtime['db'] = SimpleNamespace(articles=collection)
    assert asyncio.run(runtime['persist_article_content_update'](old, {'content': 'Rewritten'}))
    assert collection.current['primary_location'] == {**CONFIRMED, 'status': 'needs_review'}
    collection = Articles(old); collection.race = {'primary_location': {**CONFIRMED, 'label': 'Alsager'}}
    runtime['db'] = SimpleNamespace(articles=collection)
    assert not asyncio.run(runtime['persist_article_content_update'](old, {'content': 'Rewritten'}))
    assert collection.current['content'] == old['content']


def test_missing_and_null_are_different_revisions(runtime):
    old = stored(); null = {**old, 'primary_location': None}
    assert runtime['article_edit_revision'](old) != runtime['article_edit_revision'](null)


def test_archive_only_save_remains_unsupported(runtime):
    runtime['db'] = SimpleNamespace(articles=Articles(None))
    with pytest.raises(HTTPException) as error:
        asyncio.run(runtime['update_article']('fixture', payload(runtime, stored()), authorized=True))
    assert error.value.status_code == 404


def test_all_existing_content_writers_use_atomic_transition():
    tree = ast.parse((ROOT / 'backend/server.py').read_text())
    for name in ('regenerate_recent_article_content', 'regenerate_article_content', 'clean_article_content'):
        node = next(n for n in tree.body if isinstance(n, ast.AsyncFunctionDef) and n.name == name)
        assert any(isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id == 'persist_article_content_update' for n in ast.walk(node))
        assert not any(isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute) and n.func.attr == 'update_one' for n in ast.walk(node))


BASELINE = '6b424518810daf147ac18ea7f779af13f0649638'


def baseline_text(path):
    return subprocess.check_output(['git', 'show', f'{BASELINE}:{path}'], cwd=ROOT, text=True)


def test_current_production_homepage_changes_only_approved_display_fields():
    path = 'frontend/src/pages/HomePageV1.jsx'
    current = (ROOT / path).read_text()
    for new, old in [
        ('import { getPrimaryLocationLabel } from "../utils/articlePrimaryLocation";\n', ''),
        ('primary_location: a?.primary_location,', 'town: a?.location || "Cheshire",'),
        ('town={getPrimaryLocationLabel(hero)}', 'town={hero.location || "Cheshire"}')]:
        assert current.count(new) == 1
        current = current.replace(new, old)
    assert current == baseline_text(path)


def test_routing_and_homepage_retrieval_match_current_production():
    class WithoutPrimaryProjection(ast.NodeTransformer):
        def visit_Dict(self, node):
            self.generic_visit(node)
            pairs = [(k, v) for k, v in zip(node.keys, node.values)
                     if not (isinstance(k, ast.Constant) and k.value == 'primary_location'
                             and isinstance(v, ast.Constant) and v.value == 1)]
            node.keys = [p[0] for p in pairs]; node.values = [p[1] for p in pairs]
            return node
    def definitions(text):
        tree = WithoutPrimaryProjection().visit(ast.parse(text))
        names = {'get_articles', 'get_articles_by_location', 'get_cheshire_general_articles',
                 '_article_matches_public_location_hub', '_apply_public_category_hub_filter',
                 '_article_matches_public_category_hub'}
        return {n.name: ast.dump(n, include_attributes=False) for n in tree.body if getattr(n, 'name', '') in names}
    assert definitions((ROOT / 'backend/server.py').read_text()) == definitions(baseline_text('backend/server.py'))
