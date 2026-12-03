"""Cloudinary image validation, upload, and deletion service."""

import logging

import cloudinary
import cloudinary.uploader
from fastapi import HTTPException, UploadFile, status

from api.app.core.config import get_settings

logger = logging.getLogger(__name__)

MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB
ALLOWED_CONTENT_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/avif",
}


def _configure_cloudinary() -> None:
    settings = get_settings()
    if not settings.cloudinary_configured:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, "
                "CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in environment variables."
            ),
        )
    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True,
    )


def _has_valid_image_signature(data: bytes) -> bool:
    """Verify magic bytes match JPEG, PNG, WebP, or AVIF."""
    if len(data) < 12:
        return False
    if data[:3] == b"\xff\xd8\xff":
        return True
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return True
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return True
    if b"ftypavif" in data[:16] or b"ftypavis" in data[:16]:
        return True
    return False


async def validate_and_read_image(file: UploadFile) -> bytes:
    """Validate uploaded image MIME type, byte signature, and size."""
    content_type = (file.content_type or "").lower()
    if content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported image format. Allowed formats: JPEG, PNG, WebP, AVIF.",
        )

    data = await file.read()
    if not data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded image file is empty.",
        )
    if len(data) > MAX_IMAGE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Image exceeds the maximum 5 MB file size limit.",
        )
    if not _has_valid_image_signature(data):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image file content.",
        )
    return data


async def upload_image(file: UploadFile, subfolder: str = "products") -> dict:
    """Validate and upload an image to Cloudinary from the backend."""
    data = await validate_and_read_image(file)
    _configure_cloudinary()
    settings = get_settings()
    clean_sub = subfolder.strip("/ ") or "products"
    target_folder = f"{settings.CLOUDINARY_UPLOAD_FOLDER.strip('/')}/{clean_sub}"

    try:
        result = cloudinary.uploader.upload(
            data,
            folder=target_folder,
            resource_type="image",
            unique_filename=True,
            overwrite=False,
        )
    except Exception as exc:
        logger.exception("Cloudinary upload failed: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to upload image to Cloudinary.",
        ) from exc

    secure_url = result.get("secure_url")
    public_id = result.get("public_id")
    if not secure_url or not public_id:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Cloudinary returned an incomplete upload response.",
        )

    return {
        "image_url": secure_url,
        "public_id": public_id,
        "width": result.get("width"),
        "height": result.get("height"),
    }


def delete_cloudinary_asset(public_id: str | None) -> bool:
    """Delete an image from Cloudinary by public_id with resilient error handling."""
    if not public_id:
        return True
    settings = get_settings()
    if not settings.cloudinary_configured:
        logger.warning(
            "Skipping Cloudinary asset deletion for '%s': credentials not configured.",
            public_id,
        )
        return False

    try:
        cloudinary.config(
            cloud_name=settings.CLOUDINARY_CLOUD_NAME,
            api_key=settings.CLOUDINARY_API_KEY,
            api_secret=settings.CLOUDINARY_API_SECRET,
            secure=True,
        )
        response = cloudinary.uploader.destroy(public_id, invalidate=True)
        result = response.get("result") if isinstance(response, dict) else None
        if result in ("ok", "not found"):
            return True
        logger.warning("Unexpected Cloudinary destroy result for %s: %s", public_id, response)
        return False
    except Exception as exc:
        logger.error("Cloudinary deletion failed for '%s': %s", public_id, exc)
        return False
