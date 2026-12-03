"""Comprehensive backend API tests for EVERSHINE JEWELS."""

from io import BytesIO
from pathlib import Path
import sys
from unittest.mock import MagicMock, patch

from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
import pytest

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))


@pytest.fixture()
def client(tmp_path, monkeypatch):
    db_path = tmp_path / "test_evershine.db"
    db_url = f"sqlite:///{db_path.as_posix()}"

    monkeypatch.setenv("ENVIRONMENT", "development")
    monkeypatch.setenv("DATABASE_URL", db_url)
    monkeypatch.setenv("JWT_SECRET_KEY", "test_jwt_secret_key_for_evershine_jewels_only_12345")
    monkeypatch.setenv("CLOUDINARY_CLOUD_NAME", "")
    monkeypatch.setenv("CLOUDINARY_API_KEY", "")
    monkeypatch.setenv("CLOUDINARY_API_SECRET", "")

    from api.app.core.config import get_settings
    from api.app.database.session import get_engine

    get_settings.cache_clear()
    get_engine.cache_clear()

    alembic_cfg = Config(str(ROOT_DIR / "alembic.ini"))
    command.upgrade(alembic_cfg, "head")

    from api.app.scripts.create_admin import create_or_update_admin
    from api.app.scripts.seed_data import seed_database

    seed_database()
    create_or_update_admin(
        name="Test Owner",
        email="owner@evershinejewels.com",
        password="SuperSecurePassword123!",
    )

    from api.index import app

    with TestClient(app) as test_client:
        yield test_client

    get_settings.cache_clear()
    get_engine.cache_clear()


def _login_admin(client: TestClient):
    res = client.post(
        "/api/auth/login",
        json={"email": "owner@evershinejewels.com", "password": "SuperSecurePassword123!"},
    )
    assert res.status_code == 200
    return res


def test_health_and_database_url_normalization():
    from api.app.core.config import normalize_database_url

    assert (
        normalize_database_url("postgres://u:p@ep-abc.neon.tech/db?sslmode=require")
        == "postgresql+psycopg://u:p@ep-abc.neon.tech/db?sslmode=require"
    )
    assert (
        normalize_database_url("postgresql://u:p@ep-abc.neon.tech/db")
        == "postgresql+psycopg://u:p@ep-abc.neon.tech/db"
    )


def test_health_endpoint(client: TestClient):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok", "database": "ok"}


def test_auth_protection_and_httponly_cookie(client: TestClient):
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/admin/dashboard").status_code == 401
    assert client.post("/api/products", json={}).status_code == 401
    assert client.put("/api/settings", json={"business_name": "Hack"}).status_code == 401

    bad = client.post(
        "/api/auth/login",
        json={"email": "owner@evershinejewels.com", "password": "WrongPassword!"},
    )
    assert bad.status_code == 401

    login_res = _login_admin(client)
    set_cookie = login_res.headers.get("set-cookie", "").lower()
    assert "httponly" in set_cookie
    assert "evershine_admin_token" in set_cookie

    me = client.get("/api/auth/me")
    assert me.status_code == 200
    assert me.json()["email"] == "owner@evershinejewels.com"
    assert "password_hash" not in me.json()

    out = client.post("/api/auth/logout")
    assert out.status_code == 200
    assert client.get("/api/auth/me").status_code == 401


def test_public_catalog_privacy_filters_and_sorting(client: TestClient):
    # Public products return seeded 6 items, with EJ003 price hidden
    res = client.get("/api/products")
    assert res.status_code == 200
    data = res.json()
    assert data["meta"]["total"] == 6

    ej003 = next(p for p in data["items"] if p["product_code"] == "EJ003")
    assert ej003["show_price"] is False
    assert ej003["price"] is None

    # Search by product code and name
    search_res = client.get("/api/products?search=EJ001")
    assert search_res.status_code == 200
    assert len(search_res.json()["items"]) == 1
    assert search_res.json()["items"][0]["name"] == "Traditional Gold Necklace"

    # Filter by purity
    purity_res = client.get("/api/products?purity=18K")
    assert purity_res.status_code == 200
    assert [p["product_code"] for p in purity_res.json()["items"]] == ["EJ003"]

    # Sort price ascending keeps hidden-price EJ003 at the end
    sort_asc = client.get("/api/products?sort=price_asc")
    items_asc = sort_asc.json()["items"]
    assert items_asc[-1]["product_code"] == "EJ003"
    visible_prices = [p["price"] for p in items_asc if p["price"] is not None]
    assert visible_prices == sorted(visible_prices)

    # Admin sees hidden price for EJ003
    _login_admin(client)
    admin_res = client.get(f"/api/admin/products/{ej003['id']}")
    assert admin_res.status_code == 200
    assert admin_res.json()["price"] == 34500.0


def test_unpublished_product_and_inactive_category_hidden_from_public(client: TestClient):
    _login_admin(client)
    cats = client.get("/api/admin/categories").json()
    cat_id = cats[0]["id"]

    created = client.post(
        "/api/products",
        json={
            "product_code": "EJ999",
            "name": "Secret Draft Ring",
            "description": "Unpublished draft",
            "category_id": cat_id,
            "gold_purity": "22K",
            "weight": 8.5,
            "price": 72000,
            "show_price": True,
            "availability": "available",
            "is_featured": False,
            "is_new_arrival": False,
            "is_published": False,
            "images": [],
        },
    )
    assert created.status_code == 201
    prod_id = created.json()["id"]

    # Hidden from public list & details
    pub_list = client.get("/api/products?search=EJ999").json()
    assert pub_list["meta"]["total"] == 0
    assert client.get(f"/api/products/{prod_id}").status_code == 404

    # Visible to admin
    assert client.get(f"/api/admin/products/{prod_id}").status_code == 200


def test_product_crud_image_reordering_and_cloudinary_cleanup(client: TestClient, monkeypatch):
    _login_admin(client)
    monkeypatch.setenv("CLOUDINARY_CLOUD_NAME", "demo-cloud")
    monkeypatch.setenv("CLOUDINARY_API_KEY", "123456")
    monkeypatch.setenv("CLOUDINARY_API_SECRET", "secret")
    from api.app.core.config import get_settings

    get_settings.cache_clear()

    cats = client.get("/api/admin/categories").json()
    cat_id = cats[0]["id"]

    created = client.post(
        "/api/products",
        json={
            "product_code": "EJ777",
            "name": "Royal Kundan Set",
            "category_id": cat_id,
            "gold_purity": "22K",
            "weight": 42.0,
            "price": 380000,
            "show_price": True,
            "availability": "unavailable",
            "is_published": True,
            "images": [
                {
                    "image_url": "https://res.cloudinary.com/demo/image/upload/v1/a.jpg",
                    "public_id": "evershine/a",
                    "is_primary": True,
                    "display_order": 0,
                },
                {
                    "image_url": "https://res.cloudinary.com/demo/image/upload/v1/b.jpg",
                    "public_id": "evershine/b",
                    "is_primary": False,
                    "display_order": 1,
                },
            ],
        },
    )
    assert created.status_code == 201
    prod = created.json()
    img_ids = [img["id"] for img in prod["images"]]
    assert len(img_ids) == 2

    # Reorder & flip primary image
    reordered = client.put(
        f"/api/admin/products/{prod['id']}/images/reorder",
        json={"image_ids": [img_ids[1], img_ids[0]], "primary_image_id": img_ids[1]},
    )
    assert reordered.status_code == 200
    imgs_after = reordered.json()["images"]
    assert imgs_after[0]["id"] == img_ids[1]
    assert imgs_after[0]["is_primary"] is True

    # Delete product triggers Cloudinary destroy for both public_ids
    with patch("api.app.services.image_service.cloudinary.uploader.destroy") as mock_destroy:
        mock_destroy.return_value = {"result": "ok"}
        deleted = client.delete(f"/api/products/{prod['id']}")
        assert deleted.status_code == 200
        destroyed_ids = {call.args[0] for call in mock_destroy.call_args_list}
        assert destroyed_ids == {"evershine/a", "evershine/b"}


def test_category_crud_and_settings_update(client: TestClient):
    _login_admin(client)

    # Cannot delete category with products
    cats = client.get("/api/admin/categories").json()
    necklaces = next(c for c in cats if c["name"] == "Necklaces")
    del_conflict = client.delete(f"/api/categories/{necklaces['id']}")
    assert del_conflict.status_code == 409

    # Create and delete empty category
    new_cat = client.post(
        "/api/categories",
        json={"name": "Anklets", "description": "Traditional gold anklets", "is_active": True},
    )
    assert new_cat.status_code == 201
    anklet_id = new_cat.json()["id"]
    assert client.delete(f"/api/categories/{anklet_id}").status_code == 200

    # Update settings and confirm public visibility
    updated = client.put(
        "/api/settings",
        json={
            "whatsapp_number": "919876543210",
            "homepage_banner_title": "Timeless Heritage Gold",
        },
    )
    assert updated.status_code == 200
    pub_settings = client.get("/api/settings").json()
    assert pub_settings["whatsapp_number"] == "919876543210"
    assert pub_settings["homepage_banner_title"] == "Timeless Heritage Gold"

    # Dashboard stats check
    dash = client.get("/api/admin/dashboard").json()
    assert dash["total_products"] == 6
    assert dash["published_products"] == 6
    assert dash["total_categories"] == 6


def test_image_upload_validation_and_cloudinary_integration(client: TestClient, monkeypatch):
    _login_admin(client)

    # 1. Invalid MIME type rejected
    bad_mime = client.post(
        "/api/admin/images/upload",
        files={"file": ("malware.txt", BytesIO(b"hello"), "text/plain")},
    )
    assert bad_mime.status_code == 400

    # 2. Spoofed MIME with bad magic bytes rejected
    spoofed = client.post(
        "/api/admin/images/upload",
        files={"file": ("fake.jpg", BytesIO(b"not-really-a-jpeg-file"), "image/jpeg")},
    )
    assert spoofed.status_code == 400

    # 3. Valid JPEG when Cloudinary unconfigured returns 503
    valid_jpeg = b"\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00"
    unconf = client.post(
        "/api/admin/images/upload",
        files={"file": ("gold.jpg", BytesIO(valid_jpeg), "image/jpeg")},
    )
    assert unconf.status_code == 503

    # 4. Valid JPEG with mocked Cloudinary upload succeeds
    monkeypatch.setenv("CLOUDINARY_CLOUD_NAME", "demo-cloud")
    monkeypatch.setenv("CLOUDINARY_API_KEY", "123456")
    monkeypatch.setenv("CLOUDINARY_API_SECRET", "secret")
    from api.app.core.config import get_settings

    get_settings.cache_clear()

    with patch("api.app.services.image_service.cloudinary.uploader.upload") as mock_upload:
        mock_upload.return_value = {
            "secure_url": "https://res.cloudinary.com/demo-cloud/image/upload/v1/evershine/piece.jpg",
            "public_id": "evershine/piece",
            "width": 1200,
            "height": 1500,
        }
        ok = client.post(
            "/api/admin/images/upload",
            files={"file": ("piece.jpg", BytesIO(valid_jpeg), "image/jpeg")},
        )
        assert ok.status_code == 200
        body = ok.json()
        assert body["public_id"] == "evershine/piece"
        assert "cloudinary.com" in body["image_url"]
