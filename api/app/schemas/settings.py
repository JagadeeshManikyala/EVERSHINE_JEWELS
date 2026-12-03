"""Website settings Pydantic schemas."""

from datetime import datetime

from pydantic import BaseModel, Field


class WebsiteSettingsResponse(BaseModel):
    id: int
    business_name: str
    logo_url: str | None = None
    logo_public_id: str | None = None
    whatsapp_number: str | None = None
    contact_number: str | None = None
    address: str | None = None
    business_hours: str | None = None
    instagram_url: str | None = None
    facebook_url: str | None = None
    google_maps_url: str | None = None
    homepage_banner_title: str
    homepage_banner_description: str
    homepage_banner_image_url: str | None = None
    homepage_banner_public_id: str | None = None
    about_title: str | None = None
    about_story: str | None = None
    updated_at: datetime

    model_config = {"from_attributes": True}


class WebsiteSettingsUpdate(BaseModel):
    business_name: str | None = Field(default=None, min_length=2, max_length=160)
    logo_url: str | None = Field(default=None, max_length=1024)
    logo_public_id: str | None = Field(default=None, max_length=255)
    whatsapp_number: str | None = Field(default=None, max_length=32)
    contact_number: str | None = Field(default=None, max_length=48)
    address: str | None = Field(default=None, max_length=1000)
    business_hours: str | None = Field(default=None, max_length=255)
    instagram_url: str | None = Field(default=None, max_length=512)
    facebook_url: str | None = Field(default=None, max_length=512)
    google_maps_url: str | None = Field(default=None, max_length=1024)
    homepage_banner_title: str | None = Field(default=None, min_length=2, max_length=255)
    homepage_banner_description: str | None = Field(default=None, min_length=2, max_length=2000)
    homepage_banner_image_url: str | None = Field(default=None, max_length=1024)
    homepage_banner_public_id: str | None = Field(default=None, max_length=255)
    about_title: str | None = Field(default=None, max_length=255)
    about_story: str | None = Field(default=None, max_length=4000)
