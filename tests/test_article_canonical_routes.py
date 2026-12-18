import asyncio
import html
import json
import os
import re
from copy import deepcopy
from html.parser import HTMLParser
from types import SimpleNamespace

import pytest
from bson import ObjectId
from fastapi import HTTPException
from fastapi.testclient import TestClient
from starlette.requests import Request

os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
os.environ.setdefault("DB_NAME", "cheshire_test")
os.environ.setdefault("LOCAL_DEV_NO_DB", "1")
os.environ.setdefault("STRIPE_API_KEY", "sk_test_dummy")

from backend import server


MONGO_ID = "6a619fe3d25f3963602b219a"
INTERNAL_UUID = "18791001-fd2b-4973-923c-9f7035a0e12b"
TITLE = "Most sewage spills in England may be illegal, new research suggests"
SLUG = "most-sewage-spills-in-england-may-be-illegal-new-research-suggests"
CANONICAL_URL = f"https://cheshiretoday.co.uk/article/{MONGO_ID}/{SLUG}"


class FakeCursor:
    def __init__(self, documents):
        self.documents = list(documents)

    def sort(self, *args, **kwargs):
        return self

    def limit(self, value):
        self.documents = self.documents[:value]
        return self

    async def to_list(self, value):
        return self.documents[:value]


class FakeCollection:
    def __init__(self, documents=()):
        self.documents = list(documents)

    async def find_one(self, query, projection=None):
        for document in self.documents:
            if "id" in query and document.get("id") == query["id"]:
                result = dict(document)
                if projection and projection.get("_id") == 0:
                    result.pop("_id", None)
                return result
            if "_id" in query and document.get("_id") == query["_id"]:
                result = dict(document)
                if projection and projection.get("_id") == 0:
                    result.pop("_id", None)
                return result
            title_query = query.get("title")
            if isinstance(title_query, dict) and "$regex" in title_query:
                if re.search(
                    title_query["$regex"],
                    str(document.get("title") or ""),
                    re.IGNORECASE,
                ):
                    return dict(document)
        return None

    def find(self, query, projection=None):
        return FakeCursor(dict(document) for document in self.documents)


def article_document(**overrides):
    document = {
        "_id": ObjectId(MONGO_ID),
        "id": INTERNAL_UUID,
        "title": TITLE,
        "summary": "A sufficiently detailed summary for deterministic crawler metadata.",
        "content": "First paragraph.\n\nSecond paragraph.",
        "category": "UK News",
        "scope": "uk",
        "source": "Example Publisher",
        "source_url": "https://example.com/story",
        "image": "https://example.com/image.jpg",
        "publishedDate": "2026-07-22T23:47:27",
        "archived": False,
        "force_live": False,
    }
    document.update(overrides)
    return document


def request(user_agent="Mozilla/5.0"):
    return Request(
        {
            "type": "http",
            "method": "GET",
            "path": "/",
            "query_string": b"",
            "headers": [(b"user-agent", user_agent.encode("ascii"))],
        }
    )


def install_database(monkeypatch, *, active=(), archived=()):
    monkeypatch.setattr(
        server,
        "db",
        SimpleNamespace(
            articles=FakeCollection(active),
            archived_articles=FakeCollection(archived),
            authority_pages=FakeCollection(),
        ),
    )


def assert_permanent_redirect(response):
    assert response.status_code == 301
    assert response.headers["location"] == CANONICAL_URL
    assert "?" not in response.headers["location"]


@pytest.fixture
def article_spa_index(monkeypatch):
    # Use the tracked HTML shell with the real FileResponse and cache policy.
    public = server.ROOT_DIR.parent / "frontend" / "public"
    monkeypatch.setattr(server, "_FRONTEND_DIR", public)
    monkeypatch.setattr(server, "_INDEX_HTML", public / "index.html")
    return server._INDEX_HTML


def article_http_pair(path, status, user_agent="Mozilla/5.0", encoding="identity"):
    # Exercise actual route dispatch without running application startup jobs.
    client = TestClient(server.app, follow_redirects=False)
    headers = {"User-Agent": user_agent, "Accept-Encoding": encoding}
    get = client.get(path, headers=headers)
    head = client.head(path, headers=headers)
    assert get.status_code == status
    assert head.status_code == status
    assert head.headers == get.headers
    assert head.content == b""
    return get


@pytest.mark.parametrize("prefix", ["/article", "/api/article"])
@pytest.mark.parametrize("encoding", ["identity", "gzip"])
@pytest.mark.parametrize("query", ["", "?utm_source=facebook&utm_medium=social&utm_campaign=social_publishing"])
def test_article_http_canonical_and_tracked(monkeypatch, article_spa_index, prefix, encoding, query):
    install_database(monkeypatch, active=[article_document()])
    get = article_http_pair(f"{prefix}/{MONGO_ID}/{SLUG}{query}", 200, encoding=encoding)
    if encoding == "gzip":
        assert get.headers["content-encoding"] == "gzip"
        assert "Accept-Encoding" in get.headers["vary"]
    if prefix == "/article":
        assert get.content == article_spa_index.read_bytes()
        assert get.headers["cache-control"] == "public, max-age=0, must-revalidate"
    else:
        assert f'<link rel="canonical" href="{CANONICAL_URL}">' in get.text


@pytest.mark.parametrize("prefix", ["/article", "/api/article"])
@pytest.mark.parametrize(
    ("archived", "overrides", "robots"),
    [
        (False, {}, "index"),
        (False, {"manual_review_hidden_from_public": True}, "noindex"),
        (True, {}, "noindex"),
        (True, {"force_live": True}, "index"),
    ],
)
def test_article_http_crawler_visibility(monkeypatch, prefix, archived, overrides, robots):
    document = article_document(**overrides)
    if archived:
        document.pop("archived")  # Collection provenance alone must suffice.
        install_database(monkeypatch, archived=[document])
    else:
        install_database(monkeypatch, active=[document])
    get = article_http_pair(f"{prefix}/{MONGO_ID}/{SLUG}", 200, "facebookexternalhit/1.1")
    assert get.headers["cache-control"] == "public, max-age=3600"
    assert f'<link rel="canonical" href="{CANONICAL_URL}">' in get.text
    assert f'<meta property="og:url" content="{CANONICAL_URL}">' in get.text
    assert f'<meta property="og:image" content="{document["image"]}">' in get.text
    assert f'<meta name="robots" content="{robots}, follow, max-image-preview:large">' in get.text


@pytest.mark.parametrize("suffix", [
    MONGO_ID, INTERNAL_UUID, SLUG, f"{INTERNAL_UUID}/{SLUG}",
    f"{MONGO_ID}/old-title", f"000000000000000000000001/{SLUG}",
])
def test_article_http_legacy_redirects(monkeypatch, suffix):
    install_database(monkeypatch, active=[article_document()])
    get = article_http_pair(f"/article/{suffix}?utm_source=facebook&token=private", 301)
    assert_permanent_redirect(get)


def test_article_http_historical_facebook_redirect(monkeypatch):
    install_database(monkeypatch)
    old_id = "69e85a2b5c3fd0f57cf3a438"
    get = article_http_pair(f"/article/{old_id}/old-title", 301)
    assert get.headers["location"] == (
        "https://cheshiretoday.co.uk/article/69e9031c87e34f348b321972/"
        "the-cheshire-village-fighting-to-have-its-own-council"
    )


@pytest.mark.parametrize("path", [
    f"/article/{INTERNAL_UUID}/{SLUG}", f"/article/{MONGO_ID}/missing",
    f"/api/article/{MONGO_ID}/missing", "/article/too/many/segments", "/not-a-real-page",
])
def test_article_http_not_found(monkeypatch, path):
    install_database(monkeypatch)
    get = article_http_pair(path, 404, "Googlebot")
    assert "location" not in get.headers


@pytest.mark.parametrize(
    ("article_id", "slug"),
    [
        (INTERNAL_UUID, SLUG),
        (INTERNAL_UUID, "stale-title"),
        (MONGO_ID, "stale-title"),
    ],
)
def test_full_article_variants_redirect_to_mongo_canonical(
    monkeypatch,
    article_id,
    slug,
):
    install_database(monkeypatch, active=[article_document()])

    response = asyncio.run(
        server.serve_article_for_production_slug(
            article_id,
            slug,
            request(),
        )
    )

    assert_permanent_redirect(response)


@pytest.mark.parametrize("article_id", [INTERNAL_UUID, MONGO_ID])
def test_id_only_article_variants_redirect_to_mongo_canonical(
    monkeypatch,
    article_id,
):
    install_database(monkeypatch, active=[article_document()])

    response = asyncio.run(server.serve_article_for_production(article_id))

    assert_permanent_redirect(response)


@pytest.mark.parametrize(
    "user_agent",
    [
        "Mozilla/5.0",
        "Mozilla/5.0 (compatible; Googlebot/2.1)",
    ],
)
def test_current_mongo_canonical_serves_without_redirect(monkeypatch, article_spa_index, user_agent):
    install_database(monkeypatch, active=[article_document()])

    response = asyncio.run(
        server.serve_article_for_production_slug(
            MONGO_ID,
            SLUG,
            request(user_agent),
        )
    )

    assert response.status_code == 200
    if "Googlebot" in user_agent:
        html = response.body.decode("utf-8")
        assert f'<link rel="canonical" href="{CANONICAL_URL}">' in html


def test_unknown_uuid_keeps_not_found_and_never_redirects_home(monkeypatch):
    install_database(monkeypatch)

    unknown_uuid = "00000000-0000-4000-8000-000000000000"
    for operation in [
        lambda: server.serve_article_for_production(unknown_uuid),
        lambda: server.serve_article_for_production_slug(
            unknown_uuid,
            SLUG,
            request(),
        ),
        lambda: server.serve_article_for_production_slug(
            unknown_uuid,
            SLUG,
            request("Mozilla/5.0 (compatible; Googlebot/2.1)"),
        ),
    ]:
        with pytest.raises(HTTPException) as exc:
            asyncio.run(operation())

        assert exc.value.status_code == 404


def test_old_slug_only_compatibility_still_redirects_to_mongo_canonical(monkeypatch):
    install_database(monkeypatch, archived=[article_document(archived=True)])

    response = asyncio.run(
        server.serve_article_for_production(
            SLUG,
        )
    )

    assert_permanent_redirect(response)


def test_uuid_reader_and_googlebot_share_the_same_redirect(monkeypatch):
    install_database(monkeypatch, active=[article_document()])

    locations = []
    for user_agent in [
        "Mozilla/5.0",
        "Mozilla/5.0 (compatible; Googlebot/2.1)",
    ]:
        response = asyncio.run(
            server.serve_article_for_production_slug(
                INTERNAL_UUID,
                SLUG,
                request(user_agent),
            )
        )
        assert response.status_code == 301
        locations.append(response.headers["location"])

    assert locations == [CANONICAL_URL, CANONICAL_URL]


def test_archived_uuid_redirects_then_mongo_page_remains_noindex(monkeypatch):
    archived = article_document(archived=True)
    install_database(monkeypatch, archived=[archived])

    redirect = asyncio.run(
        server.serve_article_for_production_slug(
            INTERNAL_UUID,
            SLUG,
            request("Mozilla/5.0 (compatible; Googlebot/2.1)"),
        )
    )
    assert_permanent_redirect(redirect)

    response = asyncio.run(server.serve_article_html(MONGO_ID))
    html = response.body.decode("utf-8")
    assert f'<link rel="canonical" href="{CANONICAL_URL}">' in html
    assert (
        '<meta name="robots" '
        'content="noindex, follow, max-image-preview:large">'
    ) in html


@pytest.mark.parametrize("archive_reason", ["admin_delete", None])
def test_archived_collection_record_without_legacy_flag_remains_noindex(
    monkeypatch,
    archive_reason,
):
    archived = article_document()
    archived.pop("archived")
    if archive_reason is None:
        archived.pop("archive_reason", None)
    else:
        archived["archive_reason"] = archive_reason
    install_database(monkeypatch, archived=[archived])

    response = asyncio.run(
        server.serve_article_for_production_slug(
            MONGO_ID,
            SLUG,
            request("Mozilla/5.0 (compatible; Googlebot/2.1)"),
        )
    )
    html = response.body.decode("utf-8")

    assert response.status_code == 200
    assert f'<link rel="canonical" href="{CANONICAL_URL}">' in html
    assert (
        '<meta name="robots" '
        'content="noindex, follow, max-image-preview:large">'
    ) in html


def test_active_public_article_remains_indexable(monkeypatch):
    install_database(monkeypatch, active=[article_document()])

    response = asyncio.run(server.serve_article_html(MONGO_ID))
    html = response.body.decode("utf-8")

    assert 'content="index, follow, max-image-preview:large"' in html
    assert 'content="noindex, follow, max-image-preview:large"' not in html


def test_force_live_archived_collection_record_without_flag_remains_indexable(
    monkeypatch,
):
    archived = article_document(force_live=True)
    archived.pop("archived")
    archived["archive_reason"] = "admin_delete"
    install_database(monkeypatch, archived=[archived])

    response = asyncio.run(server.serve_article_html(MONGO_ID))
    html = response.body.decode("utf-8")

    assert 'content="index, follow, max-image-preview:large"' in html
    assert 'content="noindex, follow, max-image-preview:large"' not in html


def test_force_live_archived_article_remains_indexable(monkeypatch):
    install_database(
        monkeypatch,
        archived=[article_document(archived=True, force_live=True)],
    )

    response = asyncio.run(server.serve_article_html(MONGO_ID))
    html = response.body.decode("utf-8")

    assert 'content="index, follow, max-image-preview:large"' in html
    assert 'content="noindex, follow, max-image-preview:large"' not in html


def test_manual_review_hidden_article_remains_noindex(monkeypatch):
    install_database(
        monkeypatch,
        active=[article_document(manual_review_hidden_from_public=True)],
    )

    response = asyncio.run(server.serve_article_html(MONGO_ID))
    html = response.body.decode("utf-8")

    assert (
        '<meta name="robots" '
        'content="noindex, follow, max-image-preview:large">'
    ) in html

    with pytest.raises(HTTPException) as exc:
        asyncio.run(server.get_article(MONGO_ID))
    assert exc.value.status_code == 404


@pytest.mark.parametrize("article_id", [MONGO_ID, INTERNAL_UUID])
def test_legacy_seo_article_uses_current_mongo_canonical(monkeypatch, article_id):
    install_database(monkeypatch, active=[article_document()])

    response = asyncio.run(server.get_seo_article_page(article_id, request()))
    html = response.body.decode("utf-8")

    assert response.status_code == 200
    assert f'<link rel="canonical" href="{CANONICAL_URL}">' in html
    assert f'<meta property="og:url" content="{CANONICAL_URL}">' in html
    assert f'<meta name="twitter:url" content="{CANONICAL_URL}">' in html
    assert f'"@id": "{CANONICAL_URL}"' in html
    assert f'href="{CANONICAL_URL}" class="cta"' in html


def test_legacy_seo_article_uses_current_title_slug(monkeypatch):
    current_title = "Updated Cheshire Article Headline"
    current_slug = "updated-cheshire-article-headline"
    canonical = f"https://cheshiretoday.co.uk/article/{MONGO_ID}/{current_slug}"
    install_database(monkeypatch, active=[article_document(title=current_title)])

    response = asyncio.run(server.get_seo_article_page(INTERNAL_UUID, request()))
    html = response.body.decode("utf-8")

    assert response.status_code == 200
    assert f'<link rel="canonical" href="{canonical}">' in html
    assert f'<meta property="og:url" content="{canonical}">' in html


@pytest.mark.parametrize(
    ("collection", "overrides", "expected_directive"),
    [
        (
            "active",
            {"manual_review_hidden_from_public": True},
            "noindex, follow, max-image-preview:large",
        ),
        (
            "archived",
            {"archived": True},
            "noindex, follow, max-image-preview:large",
        ),
        (
            "archived",
            {},
            "noindex, follow, max-image-preview:large",
        ),
        (
            "archived",
            {"archived": True, "force_live": True},
            "index, follow, max-image-preview:large",
        ),
        (
            "archived",
            {"force_live": True},
            "index, follow, max-image-preview:large",
        ),
    ],
)
def test_legacy_seo_article_uses_shared_visibility_contract(
    monkeypatch,
    collection,
    overrides,
    expected_directive,
):
    install_database(monkeypatch, **{collection: [article_document(**overrides)]})

    response = asyncio.run(server.get_seo_article_page(MONGO_ID, request()))
    html = response.body.decode("utf-8")

    assert response.status_code == 200
    assert f'<meta name="robots" content="{expected_directive}">' in html
    assert response.headers["x-robots-tag"] == expected_directive


def test_sitemap_continues_to_emit_only_mongo_article_identity(monkeypatch):
    install_database(monkeypatch, active=[article_document()])

    response = asyncio.run(server.generate_sitemap())
    xml = response.body.decode("utf-8")

    assert CANONICAL_URL in xml
    assert INTERNAL_UUID not in xml


def test_sitemap_does_not_emit_archived_collection_record_without_flag(monkeypatch):
    archived_id = "6a619fe3d25f3963602b219b"
    archived = article_document(
        _id=ObjectId(archived_id),
        id="18791001-fd2b-4973-923c-9f7035a0e12c",
        title="Archived collection article",
    )
    archived.pop("archived")
    install_database(monkeypatch, active=[article_document()], archived=[archived])

    response = asyncio.run(server.generate_sitemap())
    xml = response.body.decode("utf-8")

    assert CANONICAL_URL in xml
    assert archived_id not in xml


def test_sensitive_query_values_are_not_forwarded(monkeypatch):
    install_database(monkeypatch, active=[article_document()])
    req = Request(
        {
            "type": "http",
            "method": "GET",
            "path": f"/article/{INTERNAL_UUID}/{SLUG}",
            "query_string": b"token=private&auth=secret&utm_source=test",
            "headers": [(b"user-agent", b"Mozilla/5.0")],
        }
    )

    response = asyncio.run(
        server.serve_article_for_production_slug(
            INTERNAL_UUID,
            SLUG,
            req,
        )
    )

    assert_permanent_redirect(response)
    assert "private" not in response.headers["location"]
    assert "secret" not in response.headers["location"]


class LegacySeoParser(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.elements = []
        self.scripts = []
        self.in_script = False
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        self.elements.append((tag, dict(attrs)))
        if tag == "script":
            self.scripts.append({"attrs": dict(attrs), "text": ""})
            self.in_script = True

    def handle_endtag(self, tag):
        if tag == "script":
            self.in_script = False

    def handle_data(self, data):
        if self.in_script:
            self.scripts[-1]["text"] += data

    def metadata(self, name):
        return [
            attrs.get("content")
            for tag, attrs in self.elements
            if tag == "meta" and (attrs.get("name") or attrs.get("property")) == name
        ]


@pytest.mark.parametrize(
    "field", ["title", "summary", "category", "author", "image", "publishedDate"]
)
def test_legacy_seo_contextually_escapes_dynamic_fields(monkeypatch, field):
    value = 'Report &copy; & O\'Brien "quoted" <em data-injected="yes">detail</em>'
    if field == "image":
        value = 'https://images.example.com/photo.jpg?x=" onerror="inert&label=<em>'
    document = article_document(**{field: value})
    before = deepcopy(document)
    install_database(monkeypatch, active=[document])

    response = asyncio.run(server.get_seo_article_page(MONGO_ID, request()))
    source = response.body.decode("utf-8")
    parsed = LegacySeoParser(source)
    description = document["summary"][:160]

    assert response.status_code == 200
    for name, expected in {
        "description": description,
        "og:description": description,
        "twitter:description": description,
        "author": document.get("author", "Cheshire Today"),
        "og:title": document["title"],
        "twitter:title": document["title"],
        "article:section": document["category"],
        "article:published_time": document["publishedDate"],
        "og:image": document["image"],
        "twitter:image": document["image"],
    }.items():
        assert parsed.metadata(name) == [expected]
    assert f'<h1>{html.escape(document["title"])}</h1>' in source
    assert f'<span>By {html.escape(document.get("author", "Cheshire Today"))}</span>' in source
    assert f'<span>{html.escape(document["category"])}</span>' in source
    assert not any("data-injected" in attrs for _, attrs in parsed.elements)
    assert not any(key.lower().startswith("on") for _, attrs in parsed.elements for key in attrs)
    image_attrs = [attrs for tag, attrs in parsed.elements if tag == "img"]
    assert image_attrs == [{"src": document["image"], "alt": document["title"]}]
    assert document == before


@pytest.mark.parametrize(
    "content",
    [
        "First line\ncontinues.\n\nSecond paragraph.",
        '<script data-injected="yes">inert fixture</script>\n\n<img src=x onerror="inert">',
        "<p>Stored markup stays literal.</p>\n<p>Another paragraph.</p>",
        "Literal &lt;tag&gt; &copy; & O'Brien — Cheshire\n\nA < B.",
        "",
    ],
)
def test_legacy_seo_body_is_literal_text_with_safe_paragraphs(monkeypatch, content):
    document = article_document(content=content)
    install_database(monkeypatch, active=[document])

    response = asyncio.run(server.get_seo_article_page(MONGO_ID, request()))
    source = response.body.decode("utf-8")
    expected = html.escape(content).replace("\n\n", "</p><p>").replace("\n", "<br>")
    expected = f"<p>{expected}</p>" if expected else ""

    assert response.status_code == 200
    assert f'<div class="content">{expected}</div>' in source
    parsed = LegacySeoParser(source)
    assert len(parsed.scripts) == 1
    assert parsed.scripts[0]["attrs"] == {"type": "application/ld+json"}
    assert not any("data-injected" in attrs for _, attrs in parsed.elements)
    assert not any(key.lower().startswith("on") for _, attrs in parsed.elements for key in attrs)


@pytest.mark.parametrize("field", ["title", "summary", "category", "author", "image", "publishedDate"])
def test_legacy_seo_json_ld_is_script_safe_and_round_trips_raw_values(monkeypatch, field):
    value = 'Cheshire &copy; & "quoted" </ScRiPt><script data-injected="yes">inert</script> café'
    if field == "image":
        value = "https://images.example.com/" + value
    document = article_document(**{field: value})
    before = deepcopy(document)
    install_database(monkeypatch, active=[document])

    response = asyncio.run(server.get_seo_article_page(MONGO_ID, request()))
    parsed = LegacySeoParser(response.body.decode("utf-8"))

    assert response.status_code == 200
    assert len(parsed.scripts) == 1
    assert parsed.scripts[0]["attrs"] == {"type": "application/ld+json"}
    schema_text = parsed.scripts[0]["text"]
    assert "</" not in schema_text
    schema = json.loads(schema_text)
    assert schema["headline"] == document["title"]
    assert schema["description"] == document["summary"][:160]
    assert schema["articleSection"] == document["category"]
    assert schema["author"]["name"] == document.get("author", "Cheshire Today")
    assert schema["image"] == [document["image"]]
    assert schema["datePublished"] == document["publishedDate"]
    assert schema["dateModified"] == document["publishedDate"]
    assert document == before


@pytest.mark.parametrize(
    ("summary", "content", "expected"),
    [
        ("", "", None),
        ("short summary", "", None),
        ("", " \n\t ", None),
        ("short summary", 'Body &copy; & "quoted" <b>detail</b>', 'Body &copy; & "quoted" <b>detail</b>'),
        ('Long summary with at least forty characters & "quotes" <detail>', "Body", 'Long summary with at least forty characters & "quotes" <detail>'),
    ],
)
def test_legacy_seo_description_fallback_escapes_only_html(monkeypatch, summary, content, expected):
    title = 'Fallback &copy; & "quoted" <em>title</em>'
    document = article_document(title=title, summary=summary, content=content)
    install_database(monkeypatch, active=[document])

    response = asyncio.run(server.get_seo_article_page(MONGO_ID, request()))
    parsed = LegacySeoParser(response.body.decode("utf-8"))
    expected = title if expected is None else expected

    assert response.status_code == 200
    for name in ("description", "og:description", "twitter:description"):
        assert parsed.metadata(name) == [expected]
    assert json.loads(parsed.scripts[0]["text"])["description"] == expected


@pytest.mark.parametrize(
    ("image", "expected"),
    [
        ("https://images.example.com/photo.jpg?crop=40:21,offset-x50&x=%2F%2B&s=signed123", None),
        ("https://i.guim.co.uk/img/media/clean.jpg?width=1200&quality=85&precrop=40:21,offset-x50,offset-y0&s=signed123", None),
        ("https://images.example.com/photo.jpg?x=1&amp;y=2", "https://images.example.com/photo.jpg?x=1&y=2"),
        ("https://ichef.bbci.co.uk/standard/240/example.jpg", "https://ichef.bbci.co.uk/standard/1024/example.jpg"),
        ("https://i2-prod.cheshire-live.co.uk/ALTERNATES/s615/example.jpg", "https://i2-prod.cheshire-live.co.uk/ALTERNATES/s1200/example.jpg"),
        (None, "https://cheshiretoday.co.uk/social-share.jpg"),
    ],
)
def test_legacy_seo_preserves_image_normalization_and_signed_queries(monkeypatch, image, expected):
    monkeypatch.setenv("PUBLIC_URL", "https://cheshiretoday.co.uk")
    document = article_document(image=image)
    before = deepcopy(document)
    install_database(monkeypatch, active=[document])

    response = asyncio.run(server.get_seo_article_page(MONGO_ID, request()))
    parsed = LegacySeoParser(response.body.decode("utf-8"))
    expected = image if expected is None else expected

    assert response.status_code == 200
    assert parsed.metadata("og:image") == [expected]
    assert parsed.metadata("twitter:image") == [expected]
    assert [attrs["src"] for tag, attrs in parsed.elements if tag == "img"] == [expected]
    assert json.loads(parsed.scripts[0]["text"])["image"] == [expected]
    assert document == before


def test_legacy_seo_get_head_preserve_dates_headers_and_delegation(monkeypatch):
    date = "2026-07-22T23:47:27.123+01:00"
    document = article_document(publishedDate=date)
    install_database(monkeypatch, active=[document])

    get_response = asyncio.run(server.get_seo_article_page(MONGO_ID, request()))
    head_response = asyncio.run(server.head_seo_article_page(MONGO_ID, request()))

    assert get_response.status_code == head_response.status_code == 200
    assert get_response.body == head_response.body
    assert dict(get_response.headers) == dict(head_response.headers)
    assert get_response.headers["cache-control"] == "public, max-age=3600"
    assert get_response.headers["x-robots-tag"] == "index, follow, max-image-preview:large"
    assert get_response.headers["content-type"] == "text/html; charset=utf-8"
    parsed = LegacySeoParser(get_response.body.decode("utf-8"))
    assert parsed.metadata("article:published_time") == [date]
    assert [(attrs["datetime"]) for tag, attrs in parsed.elements if tag == "time"] == [date]
    schema = json.loads(parsed.scripts[0]["text"])
    assert schema["datePublished"] == schema["dateModified"] == date
    for method, endpoint in (("GET", server.get_seo_article_page), ("HEAD", server.head_seo_article_page)):
        assert any(
            route.path == "/api/seo/article/{article_id}"
            and method in route.methods
            and route.endpoint is endpoint
            for route in server.app.routes
        )


@pytest.mark.parametrize("field", ["title", "summary", "category", "author", "image", "publishedDate"])
def test_legacy_seo_json_ld_escapes_html_script_opening_sequences(monkeypatch, field):
    value = 'Cheshire <!--<script> opening sequence & "quotes" — raw value'
    if field == "image":
        value = "https://images.example.com/" + value
    document = article_document(**{field: value})
    install_database(monkeypatch, active=[document])

    response = asyncio.run(server.get_seo_article_page(MONGO_ID, request()))
    parsed = LegacySeoParser(response.body.decode("utf-8"))

    assert response.status_code == 200
    assert len(parsed.scripts) == 1
    schema_text = parsed.scripts[0]["text"]
    # HTMLParser does not model HTML5's double-escaped script state. This
    # stronger serialization invariant prevents entering it in a browser.
    assert "<" not in schema_text
    schema = json.loads(schema_text)
    assert {
        "title": schema["headline"],
        "summary": schema["description"],
        "category": schema["articleSection"],
        "author": schema["author"]["name"],
        "image": schema["image"][0],
        "publishedDate": schema["datePublished"],
    }[field] == value
