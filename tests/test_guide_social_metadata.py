import asyncio
import copy
import html
import io
import os
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock

import httpx
import pytest
from fastapi import HTTPException
from PIL import Image
from starlette.requests import Request

os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
os.environ.setdefault("DB_NAME", "cheshire_test")
os.environ.setdefault("LOCAL_DEV_NO_DB", "1")
os.environ.setdefault("STRIPE_API_KEY", "sk_test_dummy")

from backend import server


SLUG = "best-self-storage-services-uk-home-business"
DEDICATED_IMAGE = "https://cheshiretoday.co.uk/images/self-storage-guide-2026.jpg"
IMAGE_METADATA = {
    "og:image": "https://cheshiretoday.co.uk/social-share.jpg",
    "og:image:width": "1200",
    "og:image:height": "630",
    "og:image:type": "image/jpeg",
}


def guide_request(user_agent, slug=SLUG):
    return Request({
        "type": "http",
        "method": "GET",
        "path": f"/guides/{slug}",
        "headers": [(b"user-agent", user_agent.encode())],
        "query_string": b"",
    })


def install_guide(monkeypatch, *, thin=False, slug=SLUG):
    document = {
        "slug": slug,
        "title": 'Storage & space for "Cheshire"',
        "category": "Home & Business",
        "status": "live" if thin else "published",
        "updatedAt": "2026-11-27T10:00:00Z",
        "sections": [{
            "type": "tool",
            "name": "Safestore",
            "rating": 4.5,
            "content": "Practical storage for homes & businesses. " * (1 if thin else 24),
            "affiliate_link": "https://example.test/affiliate?merchant=storage&campaign=guide",
        }],
    }
    find_one = AsyncMock(return_value=document)
    monkeypatch.setattr(server, "db", SimpleNamespace(
        authority_pages=SimpleNamespace(find_one=find_one),
    ))
    return document, find_one


@pytest.mark.parametrize("user_agent", [
    "facebookexternalhit/1.1",
    "Facebot",
    "Mozilla/5.0 (compatible; Googlebot/2.1)",
])
@pytest.mark.parametrize("slug, expected_image", [
    (SLUG, DEDICATED_IMAGE),
    ("best-virtual-office-services-small-business-uk", IMAGE_METADATA["og:image"]),
    (SLUG + "-other", IMAGE_METADATA["og:image"]),
])
def test_public_guide_crawler_has_complete_image_metadata(monkeypatch, user_agent, slug, expected_image):
    document, find_one = install_guide(monkeypatch, slug=slug)
    original = copy.deepcopy(document)
    canonical = f"https://cheshiretoday.co.uk/guides/{slug}"

    response = asyncio.run(server.serve_guide_for_production(slug, guide_request(user_agent, slug)))
    body = response.body.decode("utf-8")

    assert response.status_code == 200
    assert response.headers["cache-control"] == "public, max-age=3600"
    for name, value in {**IMAGE_METADATA, "og:image": expected_image}.items():
        assert body.count(f'<meta property="{name}" content="{value}">') == 1
    escaped_title = html.escape(document["title"])
    section = document["sections"][0]
    description = " ".join([
        section["name"], f'Rating: {section["rating"]}', section["content"].strip(),
    ])[:180]
    assert f"<title>{escaped_title}</title>" in body
    assert f'<meta property="og:title" content="{escaped_title}">' in body
    assert f'<meta name="description" content="{html.escape(description)}">' in body
    assert f'<meta property="og:description" content="{html.escape(description)}">' in body
    assert f'<link rel="canonical" href="{canonical}">' in body
    assert f'<meta property="og:url" content="{canonical}">' in body
    assert '<meta name="robots" content="index, follow, max-image-preview:large">' in body
    assert f'<p>{html.escape(section["content"].strip())}</p>' in body
    assert (
        f'<a href="{html.escape(section["affiliate_link"])}" '
        'rel="nofollow sponsored noopener" target="_blank">Safestore</a>'
    ) in body
    find_one.assert_awaited_once_with({"slug": slug, "status": {"$in": ["published", "live"]}})
    assert document == original


@pytest.mark.parametrize("slug, expected_image", [
    (SLUG, DEDICATED_IMAGE),
    ("best-virtual-office-services-small-business-uk", IMAGE_METADATA["og:image"]),
])
def test_thin_live_guide_keeps_noindex_with_social_image(monkeypatch, slug, expected_image):
    install_guide(monkeypatch, thin=True, slug=slug)

    response = asyncio.run(server.serve_guide_for_production(slug, guide_request("facebookexternalhit/1.1", slug)))
    body = response.body.decode("utf-8")

    assert response.status_code == 200
    assert '<meta name="robots" content="noindex, follow, max-image-preview:large">' in body
    for name, value in {**IMAGE_METADATA, "og:image": expected_image}.items():
        assert body.count(f'<meta property="{name}" content="{value}">') == 1


def test_unavailable_guide_still_returns_not_found(monkeypatch):
    find_one = AsyncMock(return_value=None)
    monkeypatch.setattr(server, "db", SimpleNamespace(
        authority_pages=SimpleNamespace(find_one=find_one),
    ))

    with pytest.raises(HTTPException) as error:
        asyncio.run(server.serve_guide_for_production(SLUG, guide_request("facebookexternalhit/1.1")))

    assert error.value.status_code == 404
    find_one.assert_awaited_once_with({"slug": SLUG, "status": {"$in": ["published", "live"]}})


def test_article_keeps_its_own_social_image(monkeypatch):
    image = "https://images.example.test/article-specific.jpg"
    article = {
        "_id": "6a619fe3d25f3963602b219a",
        "id": "article-preview-control",
        "title": "Cheshire article preview",
        "summary": "An existing article retains its own photograph in social previews.",
        "content": "Existing article body.",
        "image": image,
    }
    lookup = AsyncMock(return_value=(article, False))
    monkeypatch.setattr(server, "_find_article_with_archive_provenance", lookup)

    response = asyncio.run(server.serve_article_html(article["id"]))
    body = response.body.decode("utf-8")

    assert response.status_code == 200
    assert f'<meta property="og:image" content="{image}">' in body
    assert f'<meta name="twitter:image" content="{image}">' in body
    assert f'<meta property="og:image" content="{IMAGE_METADATA["og:image"]}">' not in body
    assert f'<meta property="og:image" content="{DEDICATED_IMAGE}">' not in body
    lookup.assert_awaited_once_with(article["id"])


def test_dedicated_image_is_served_as_a_1200_by_630_jpeg(monkeypatch):
    public_dir = Path(__file__).resolve().parents[1] / "frontend/public"
    monkeypatch.setattr(server, "_FRONTEND_DIR", public_dir)

    async def fetch_asset():
        async with httpx.AsyncClient(
            transport=httpx.ASGITransport(app=server.app),
            base_url="https://cheshiretoday.co.uk",
        ) as client:
            return await client.get(
                "/images/self-storage-guide-2026.jpg",
                headers={"User-Agent": "facebookexternalhit/1.1"},
            )

    response = asyncio.run(fetch_asset())

    assert response.status_code == 200
    assert response.headers["content-type"] == "image/jpeg"
    assert response.headers["cache-control"] == "public, max-age=3600"
    assert response.content == (public_dir / "images/self-storage-guide-2026.jpg").read_bytes()
    with Image.open(io.BytesIO(response.content)) as image:
        image.load()
        assert image.format == "JPEG"
        assert image.size == (1200, 630)
        assert image.mode == "RGB"
