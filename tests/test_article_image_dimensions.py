"""Offline production-body tests; no application startup, connections or image fetching."""
import asyncio
import ast
from copy import deepcopy
from datetime import datetime, timezone
import logging
from pathlib import Path
from types import SimpleNamespace
from typing import List, Optional
import uuid
import sys
import json
import hashlib
import unicodedata
from typing import Literal

from bson import ObjectId
from fastapi import HTTPException
from pydantic import BaseModel, Field, ValidationError, StrictBool, field_validator
import pytest


ROOT = Path(__file__).resolve().parents[1]
IMAGE = 'https://example.test/original.jpg'
DIMS = {'url': IMAGE, 'width': 640, 'height': 800}


@pytest.fixture
def runtime(monkeypatch):
    def forbidden(*args, **kwargs):
        raise AssertionError('Network forbidden in image metadata tests')

    monkeypatch.setattr('socket.socket.connect', forbidden)
    monkeypatch.setitem(sys.modules, 'app.news_feed_service', SimpleNamespace(
        get_article_priority_location=lambda *_: None,
    ))
    source = ast.parse((ROOT / 'backend/server.py').read_text())
    names = {'ArticleImageDimensions', 'ManualArticleCreate', 'PrimaryLocationConfirmation',
             'article_edit_revision', 'article_snapshot_filter', 'apply_primary_location_transition',
             'matching_article_image_dimensions', 'create_manual_article', 'update_article'}
    constants = {'ARTICLE_EDIT_SNAPSHOT_FIELDS', '_PRIMARY_LOCATION_OMITTED'}
    nodes = [deepcopy(node) for node in source.body if getattr(node, 'name', '') in names or
             isinstance(node, ast.Assign) and any(isinstance(t, ast.Name) and t.id in constants for t in node.targets)]
    assert {getattr(node, 'name', '') for node in nodes} >= names
    for node in nodes:
        if hasattr(node, 'decorator_list'): node.decorator_list = []
    namespace = dict(BaseModel=BaseModel, Field=Field, Optional=Optional, List=List,
                     datetime=datetime, timezone=timezone, uuid=uuid, ObjectId=ObjectId,
                     HTTPException=HTTPException, logger=logging.getLogger('image_dimensions'),
                     json=json, hashlib=hashlib, unicodedata=unicodedata, Literal=Literal,
                     StrictBool=StrictBool, field_validator=field_validator,
                     Depends=lambda _: None, get_admin_auth=lambda: False,
                     normalise_manual_article_location=lambda value: value,
                     resolve_manual_article_image=lambda image, _source: image.strip())
    exec(compile(ast.Module(body=nodes, type_ignores=[]), 'production-image-metadata', 'exec'), namespace)
    return namespace


def request(runtime, **changes):
    payload = dict(title='Verified Cheshire school update', content='Verified content.',
                   category='Local News', image=IMAGE, source_url='', location='chester')
    payload.update(changes)
    return runtime['ManualArticleCreate'](**payload)


class Articles:
    def __init__(self, existing=None):
        self.existing = deepcopy(existing)
        self.inserted = None
        self.operation = None
        self.reads = 0

    async def find_one(self, query):
        self.reads += 1
        return deepcopy(self.existing)

    async def insert_one(self, article):
        self.inserted = deepcopy(article)
        return SimpleNamespace(inserted_id=ObjectId('000000000000000000000001'))

    async def update_one(self, query, operation):
        self.operation = deepcopy(operation)
        return SimpleNamespace(acknowledged=True, matched_count=1, modified_count=1)


def save(runtime, *, existing=None, resolved=None, **changes):
    collection = Articles(existing)
    runtime['db'] = SimpleNamespace(articles=collection)
    if resolved is not None:
        runtime['resolve_manual_article_image'] = lambda *_: resolved
    if existing:
        changes['expected_revision'] = runtime['article_edit_revision'](existing)
    endpoint = runtime['update_article'] if existing else runtime['create_manual_article']
    args = ('synthetic-id', request(runtime, **changes)) if existing else (request(runtime, **changes),)
    result = asyncio.run(endpoint(*args, authorized=True))
    assert collection.reads == int(existing is not None)  # No added metadata lookup.
    assert result['success'] is True
    return collection


def stored(**changes):
    return dict(_id=ObjectId('000000000000000000000002'), id='synthetic-id',
                image=IMAGE, image_dimensions=deepcopy(DIMS), **changes)


def test_new_image_persists_exact_verified_dimensions(runtime):
    collection = save(runtime, image_dimensions=DIMS)
    assert collection.inserted['image_dimensions'] == DIMS


@pytest.mark.parametrize('changes', [dict(), {'image_dimensions': None},
                                     {'image_dimensions': {**DIMS, 'url': IMAGE + '?old'}}])
def test_create_without_matching_metadata_remains_legacy_compatible(runtime, changes):
    assert 'image_dimensions' not in save(runtime, **changes).inserted


@pytest.mark.parametrize('field,value', [('width', 0), ('height', -1), ('width', True),
                                       ('height', '800'), ('width', 640.5),
                                       ('height', float('inf')), ('url', 1)])
def test_malformed_input_is_rejected_before_persistence(runtime, field, value):
    with pytest.raises(ValidationError):
        request(runtime, image_dimensions={**DIMS, field: value})


def test_unrelated_edit_preserves_existing_valid_metadata(runtime):
    collection = save(runtime, existing=stored(), title='Updated title')
    assert collection.operation['$set']['image_dimensions'] == DIMS
    assert 'image_dimensions' not in collection.operation.get('$unset', {})


@pytest.mark.parametrize('resolved', ['https://example.test/replacement.jpg', ''])
def test_image_replacement_or_resolver_change_unsets_old_dimensions(runtime, resolved):
    collection = save(runtime, existing=stored(), resolved=resolved, image_dimensions=DIMS)
    assert 'image_dimensions' not in collection.operation['$set']
    assert collection.operation['$unset']['image_dimensions'] == ''


def test_replacement_with_new_exact_metadata_succeeds(runtime):
    image = 'https://example.test/new.jpg'
    dimensions = {'url': image, 'width': 600, 'height': 900}
    collection = save(runtime, existing=stored(), image=image, image_dimensions=dimensions)
    assert collection.operation['$set']['image_dimensions'] == dimensions


@pytest.mark.parametrize('metadata', [None, {'url': IMAGE, 'width': 0, 'height': 800},
                                    {**DIMS, 'url': IMAGE + '?old'}])
def test_invalid_stored_metadata_is_not_preserved(runtime, metadata):
    existing = stored()
    existing['image_dimensions'] = metadata
    collection = save(runtime, existing=existing)
    assert 'image_dimensions' not in collection.operation['$set']
    assert collection.operation['$unset']['image_dimensions'] == ''


def test_existing_article_without_metadata_still_updates(runtime):
    existing = stored()
    del existing['image_dimensions']
    assert 'image_dimensions' not in save(runtime, existing=existing).operation['$set']


def test_exact_homepage_pools_project_metadata_without_added_queries():
    tree = ast.parse((ROOT / 'backend/server.py').read_text())
    handler = next(node for node in tree.body if getattr(node, 'name', '') == 'get_articles')
    local = next(node.value for node in ast.walk(handler) if isinstance(node, ast.Assign)
                 and any(isinstance(target, ast.Name) and target.id == 'local_projection' for target in node.targets))
    assert ast.literal_eval(local)['image_dimensions'] == 1
    finds = [node for node in ast.walk(handler) if isinstance(node, ast.Call)
             and isinstance(node.func, ast.Attribute) and node.func.attr == 'find'
             and node.args and isinstance(node.args[0], ast.Name)
             and node.args[0].id in {'force_q', 'uk_q', 'fallback_q'}]
    assert len(finds) == 3
    assert all(ast.literal_eval(node.args[1])['image_dimensions'] == 1 for node in finds)


@pytest.fixture
def homepage_response(monkeypatch):
    """Exercise the real ASGI route with only existing synthetic Mongo fixtures."""
    import httpx
    from tests.test_homepage_article_list_timing import (
        FakeArticlesCollection, _article, server,
    )

    def forbidden(*args, **kwargs):
        raise AssertionError('Network forbidden in homepage metadata response tests')

    monkeypatch.setattr('socket.socket.connect', forbidden)
    monkeypatch.setenv('UK_FILTER_NOISE', '0')
    monkeypatch.setenv('HOMEPAGE_ARTICLE_LIST_TIMING', 'false')

    def fetch(metadata=None, *, include_metadata=True):
        stories = [_article(1, local=True), _article(2, local=True)]
        stories[0]['image'] = IMAGE
        if include_metadata:
            stories[0]['image_dimensions'] = deepcopy(metadata)
        collection = FakeArticlesCollection(local=stories, uk=[_article(101, local=False)])
        before = deepcopy(collection.local)
        monkeypatch.setattr(server.db, 'articles', collection)

        async def call():
            async with httpx.AsyncClient(
                transport=httpx.ASGITransport(app=server.app), base_url='http://offline.test',
            ) as client:
                response = await client.get('/api/articles?limit=80')
                assert response.status_code == 200
                return response.json()

        result = asyncio.run(call())
        assert collection.local == before  # Read validation never edits stored records.
        reads = [item[0] for item in collection.calls]
        assert reads == ['find', 'aggregate', 'find', 'find']
        return result

    return fetch


def test_homepage_response_preserves_valid_matching_dimensions_and_all_other_fields(homepage_response):
    expected = homepage_response(include_metadata=False)
    target = next(article for article in expected if article['id'] == 'article-1')
    target['image_dimensions'] = deepcopy(DIMS)
    assert homepage_response(DIMS) == expected


@pytest.mark.parametrize('metadata', [
    None, {}, 'malformed', [],
    {**DIMS, 'width': 0}, {**DIMS, 'height': -1},
    {'url': IMAGE, 'width': 640}, {**DIMS, 'height': None},
    {**DIMS, 'width': '640'}, {**DIMS, 'height': 800.5},
    {**DIMS, 'width': True}, {**DIMS, 'width': 9007199254740992},
    {**DIMS, 'url': IMAGE + '?different'},
    {'width': 640, 'height': 800}, {**DIMS, 'unexpected': 'value'},
])
def test_homepage_response_omits_invalid_metadata_without_changing_articles_or_order(
    homepage_response, metadata,
):
    expected = homepage_response(include_metadata=False)
    assert [article['id'] for article in expected] == ['article-1', 'article-2', 'article-101']
    assert homepage_response(metadata) == expected


def test_homepage_response_keeps_legacy_articles_without_dimension_metadata(homepage_response):
    result = homepage_response(include_metadata=False)
    assert len(result) == 3
    assert all('image_dimensions' not in article for article in result)
