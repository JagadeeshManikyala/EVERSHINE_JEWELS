"""Website settings ORM model."""

from datetime import datetime, timezone

from sqlalchemy import DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from api.app.database.session import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class WebsiteSettings(Base):
    """Singleton configuration row storing EVERSHINE JEWELS storefront settings."""

    __tablename__ = "website_settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    business_name: Mapped[str] = mapped_column(
        String(160), nullable=False, default="EVERSHINE JEWELS"
    )
    logo_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    logo_public_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    whatsapp_number: Mapped[str | None] = mapped_column(String(32), nullable=True)
    contact_number: Mapped[str | None] = mapped_column(String(48), nullable=True)
    address: Mapped[str | None] = mapped_column(Text, nullable=True)
    business_hours: Mapped[str | None] = mapped_column(String(255), nullable=True)
    instagram_url: Mapped[str | None] = mapped_column(String(512), nullable=True)
    facebook_url: Mapped[str | None] = mapped_column(String(512), nullable=True)
    google_maps_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    homepage_banner_title: Mapped[str] = mapped_column(
        String(255), nullable=False, default="Elegance That Lasts Forever"
    )
    homepage_banner_description: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default="Discover timeless gold jewellery crafted to make every moment special.",
    )
    homepage_banner_image_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    homepage_banner_public_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    about_title: Mapped[str | None] = mapped_column(
        String(255), nullable=True, default="A Heritage of Pure Gold Craftsmanship"
    )
    about_story: Mapped[str | None] = mapped_column(Text, nullable=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow
    )
