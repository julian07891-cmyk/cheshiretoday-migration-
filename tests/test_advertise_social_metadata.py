import asyncio
import hashlib
import io
import os
import re
from html.parser import HTMLParser
from pathlib import Path

import httpx
import pytest
from PIL import Image

os.environ.setdefault("MONGO_URL", "mongodb://127.0.0.1:27017")
os.environ.setdefault("DB_NAME", "cheshire_test")
os.environ.setdefault("LOCAL_DEV_NO_DB", "1")
os.environ.setdefault("STRIPE_API_KEY", "sk_test_dummy")

from backend import server


ROOT = Path(__file__).resolve().parents[1]
PAGE_URL = "https://cheshiretoday.co.uk/advertise"
PAGE_TITLE = "Advertise on Cheshire Today"
PAGE_DESCRIPTION = "Local advertising from just 50p a day. £15 paid upfront per 30-day campaign. No long-term commitment. No automatic renewal."
PAGE_IMAGE = "https://cheshiretoday.co.uk/images/cheshire-today-advertising.jpg"
IMAGE_SHA256 = "5b2772918ff808971faa221963d62b95eac4267249dfd034b285674fd46f580d"
FIELDS = {
    "description": PAGE_DESCRIPTION,
    "og:type": "website", "og:url": PAGE_URL, "og:title": PAGE_TITLE,
    "og:description": PAGE_DESCRIPTION, "og:image": PAGE_IMAGE,
    "og:image:secure_url": PAGE_IMAGE, "og:image:width": "1200",
    "og:image:height": "630", "og:image:type": "image/jpeg",
    "og:image:alt": "Cheshire Today local advertising from 50p a day",
    "twitter:card": "summary_large_image", "twitter:url": PAGE_URL,
    "twitter:title": PAGE_TITLE, "twitter:description": PAGE_DESCRIPTION,
    "twitter:image": PAGE_IMAGE,
    "twitter:image:alt": "Cheshire Today local advertising from 50p a day",
}


class HeadTags(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.meta = {}
        self.canonical = []
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "meta":
            key = attrs.get("property") or attrs.get("name")
            self.meta.setdefault(key, []).append(attrs.get("content"))
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonical.append(attrs.get("href"))


@pytest.fixture
def public_shell(monkeypatch):
    public_dir = ROOT / "frontend/public"
    monkeypatch.setattr(server, "_FRONTEND_DIR", public_dir)
    monkeypatch.setattr(server, "_INDEX_HTML", public_dir / "index.html")
    return (public_dir / "index.html").read_text()


def fetch(path, user_agent="Mozilla/5.0", method="GET"):
    async def request():
        async with httpx.AsyncClient(
            transport=httpx.ASGITransport(app=server.app),
            base_url="https://cheshiretoday.co.uk",
        ) as client:
            return await client.request(method, path, headers={"User-Agent": user_agent})
    return asyncio.run(request())


@pytest.mark.parametrize("user_agent", ["Mozilla/5.0", "facebookexternalhit/1.1", "Facebot", "Googlebot"])
@pytest.mark.parametrize("path", ["/advertise", "/advertise/?utm_source=facebook&fbclid=fixture"])
def test_advertising_raw_response_owns_complete_unique_metadata(public_shell, path, user_agent):
    response = fetch(path, user_agent)
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/html")
    assert response.headers["cache-control"] == "public, max-age=0, must-revalidate"
    tags = HeadTags(response.text)
    assert tags.canonical == [PAGE_URL]
    assert re.findall(r"<title[^>]*>(.*?)</title>", response.text) == [PAGE_TITLE]
    for name, value in FIELDS.items():
        assert tags.meta[name] == [value]
    original = HeadTags(public_shell)
    assert tags.meta.get("robots") == original.meta.get("robots")
    assert response.headers.get("x-robots-tag") is None
    for name, values in original.meta.items():
        if name not in FIELDS:
            assert tags.meta[name] == values
    assert response.text.split("</head>", 1)[1] == public_shell.split("</head>", 1)[1]
    assert re.findall(r"<script\b.*?</script>", response.text, re.DOTALL) == re.findall(r"<script\b.*?</script>", public_shell, re.DOTALL)
    assert "utm_source" not in response.text
    assert "fbclid" not in response.text


def test_browser_and_facebook_receive_identical_html_and_head_headers(public_shell):
    browser = fetch("/advertise")
    facebook = fetch("/advertise", "facebookexternalhit/1.1")
    head = fetch("/advertise", method="HEAD")
    assert browser.content == facebook.content
    assert head.status_code == browser.status_code == 200
    assert head.content == b""
    for name in ("content-type", "content-length", "cache-control"):
        assert head.headers[name] == browser.headers[name]


@pytest.mark.parametrize("path", ["/advertise/pay?token=fixture", "/advertise/payment-success?session_id=fixture", "/privacy"])
@pytest.mark.parametrize("user_agent", ["Mozilla/5.0", "facebookexternalhit/1.1"])
def test_other_spa_routes_and_payment_routes_keep_the_original_shell(public_shell, path, user_agent):
    response = fetch(path, user_agent)
    assert response.status_code == 200
    assert response.text == public_shell
    assert PAGE_IMAGE not in response.text


def test_browser_homepage_retains_the_original_shell(public_shell):
    assert fetch("/").text == public_shell


@pytest.mark.parametrize("path", ["/advertise-other", "/advertise/unknown"])
def test_near_match_paths_remain_404_without_campaign_metadata(public_shell, path):
    response = fetch(path, "facebookexternalhit/1.1")
    assert response.status_code == 404
    assert PAGE_IMAGE not in response.text
    assert '<meta name="robots" content="noindex, follow">' in response.text


def test_missing_frontend_build_keeps_the_existing_error(monkeypatch, tmp_path):
    monkeypatch.setattr(server, "_FRONTEND_DIR", tmp_path)
    monkeypatch.setattr(server, "_INDEX_HTML", tmp_path / "index.html")
    response = fetch("/advertise")
    assert response.status_code == 500
    assert response.json() == {"detail": "frontend_build missing (React build not present)"}


def test_approved_jpeg_is_served_unchanged_with_matching_dimensions(public_shell):
    response = fetch("/images/cheshire-today-advertising.jpg", "facebookexternalhit/1.1")
    assert response.status_code == 200
    assert response.headers["content-type"] == "image/jpeg"
    assert hashlib.sha256(response.content).hexdigest() == IMAGE_SHA256
    with Image.open(io.BytesIO(response.content)) as image:
        image.load()
        assert image.format == "JPEG"
        assert image.size == (1200, 630)
        assert image.mode == "RGB"
