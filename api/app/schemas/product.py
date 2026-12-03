"""Product and ProductImage Pydantic schemas."""

from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field, field_validator

from api.app.schemas.common import PaginationMeta

GoldPurity = Literal["18K", "22K", "24K"]
AvailabilityStatus = Literal["available", "unavailable"]


class ProductImageInput(BaseModel):
    id: int | None = None
    image_url: str = Field(min_length=1, max_length=1024)
    public_id: str | None = Field(default=None, max_length=255)
    is_primary: bool = False
    display_order: int = Field(default=0, ge=0)


class ProductImageResponse(BaseModel):
    id: int
    product_id: int
    image_url: str
    public_id: str | None = None
    is_primary: bool
    display_order: int
    created_at: datetime

    model_config = {"from_attributes": True}


class ProductPublicImageResponse(BaseModel):
    id: int
    image_url: str
    is_primary: bool
    display_order: int

    model_config = {"from_attributes": True}


class ProductCategorySummary(BaseModel):
    id: int
    name: str
    slug: str

    model_config = {"from_attributes": True}


class ProductBase(BaseModel):
    product_code: str = Field(min_length=2, max_length=64)
    name: str = Field(min_length=2, max_length=200)
    description: str | None = Field(default=None, max_length=4000)
    category_id: int = Field(gt=0)
    gold_purity: GoldPurity
    weight: Decimal = Field(gt=0, max_digits=10, decimal_places=3)
    price: Decimal | None = Field(default=None, ge=0, max_digits=12, decimal_places=2)
    show_price: bool = False
    availability: AvailabilityStatus = "available"
    is_featured: bool = False
    is_new_arrival: bool = False
    is_published: bool = True

    @field_validator("product_code", mode="before")
    @classmethod
    def normalize_code(cls, value: str) -> str:
        return value.strip().upper() if isinstance(value, str) else value

    @field_validator("name", mode="before")
    @classmethod
    def trim_name(cls, value: str) -> str:
        return value.strip() if isinstance(value, str) else value


class ProductCreate(ProductBase):
    images: list[ProductImageInput] = Field(default_factory=list)


class ProductUpdate(BaseModel):
    product_code: str | None = Field(default=None, min_length=2, max_length=64)
    name: str | None = Field(default=None, min_length=2, max_length=200)
    description: str | None = Field(default=None, max_length=4000)
    category_id: int | None = Field(default=None, gt=0)
    gold_purity: GoldPurity | None = None
    weight: Decimal | None = Field(default=None, gt=0, max_digits=10, decimal_places=3)
    price: Decimal | None = Field(default=None, ge=0, max_digits=12, decimal_places=2)
    show_price: bool | None = None
    availability: AvailabilityStatus | None = None
    is_featured: bool | None = None
    is_new_arrival: bool | None = None
    is_published: bool | None = None
    images: list[ProductImageInput] | None = None

    @field_validator("product_code", mode="before")
    @classmethod
    def normalize_code(cls, value: str | None) -> str | None:
        return value.strip().upper() if isinstance(value, str) else value

    @field_validator("name", mode="before")
    @classmethod
    def trim_name(cls, value: str | None) -> str | None:
        return value.strip() if isinstance(value, str) else value


class ProductPublicResponse(BaseModel):
    id: int
    product_code: str
    name: str
    description: str | None
    category_id: int
    category: ProductCategorySummary
    gold_purity: GoldPurity
    weight: float
    price: float | None = None
    show_price: bool
    availability: AvailabilityStatus
    is_featured: bool
    is_new_arrival: bool
    is_published: bool
    images: list[ProductPublicImageResponse]
    created_at: datetime
    updated_at: datetime


class ProductAdminResponse(BaseModel):
    id: int
    product_code: str
    name: str
    description: str | None
    category_id: int
    category: ProductCategorySummary
    gold_purity: GoldPurity
    weight: float
    price: float | None = None
    show_price: bool
    availability: AvailabilityStatus
    is_featured: bool
    is_new_arrival: bool
    is_published: bool
    images: list[ProductImageResponse]
    created_at: datetime
    updated_at: datetime


class PaginatedProductPublicResponse(BaseModel):
    items: list[ProductPublicResponse]
    meta: PaginationMeta


class PaginatedProductAdminResponse(BaseModel):
    items: list[ProductAdminResponse]
    meta: PaginationMeta


class ImageUploadResponse(BaseModel):
    image_url: str
    public_id: str
    width: int | None = None
    height: int | None = None
    product_image_id: int | None = None


class ReorderImagesRequest(BaseModel):
    image_ids: list[int] = Field(min_length=1)
    primary_image_id: int | None = None
