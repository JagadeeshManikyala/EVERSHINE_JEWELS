"""Website settings singleton service."""

from sqlalchemy.orm import Session

from api.app.models.settings import WebsiteSettings
from api.app.schemas.settings import WebsiteSettingsUpdate
from api.app.services.image_service import delete_cloudinary_asset


def get_or_init_settings(db: Session) -> WebsiteSettings:
    """Return singleton website settings row, initializing defaults if absent."""
    row = db.get(WebsiteSettings, 1)
    if not row:
        row = WebsiteSettings(
            id=1,
            business_name="EVERSHINE JEWELS",
            homepage_banner_title="Elegance That Lasts Forever",
            homepage_banner_description=(
                "Discover timeless gold jewellery crafted to make every moment special."
            ),
            about_title="Crafted in Pure Gold, Inspired by Heritage",
            about_story=(
                "EVERSHINE JEWELS brings together time-honoured Indian gold craftsmanship "
                "and modern minimal design, offering personal service for every occasion."
            ),
        )
        db.add(row)
        db.commit()
        db.refresh(row)
    return row


def update_settings(db: Session, payload: WebsiteSettingsUpdate) -> WebsiteSettings:
    """Update website settings and remove replaced Cloudinary images."""
    row = get_or_init_settings(db)
    old_logo_pid = row.logo_public_id
    old_banner_pid = row.homepage_banner_public_id

    data = payload.model_dump(exclude_unset=True)
    for key, value in data.items():
        if isinstance(value, str):
            cleaned = value.strip()
            setattr(row, key, cleaned if cleaned or key in ("business_name", "homepage_banner_title", "homepage_banner_description") else "")
        else:
            setattr(row, key, value)

    db.commit()
    db.refresh(row)

    if "logo_public_id" in data and old_logo_pid and old_logo_pid != row.logo_public_id:
        delete_cloudinary_asset(old_logo_pid)
    if (
        "homepage_banner_public_id" in data
        and old_banner_pid
        and old_banner_pid != row.homepage_banner_public_id
    ):
        delete_cloudinary_asset(old_banner_pid)

    return row
