"""Neon S3-compatible object storage image validation, upload, retrieval, and deletion."""

import logging
import uuid

import boto3
from botocore.config import Config
from botocore.exceptions import BotoCoreError, ClientError
from fastapi import HTTPException, UploadFile, status

from api.app.core.config import Settings, get_settings

logger = logging.getLogger(__name__)

# Keep uploads within 4 MB so requests/responses stay comfortably inside Vercel's 4.5 MB body limit.
MAX_IMAGE_SIZE_BYTES = 4 * 1024 * 1024
ALLOWED_CONTENT_TYPES = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/avif": "avif",
    "image/x-icon": "ico",
    "image/vnd.microsoft.icon": "ico",
}


def _strip_expect_header(request, **_kwargs) -> None:
    """Strip Expect: 100-continue so S3-compatible gateways do not wait on 100 Continue."""
    request.headers.pop("Expect", None)


def build_s3_client(settings: Settings | None = None):
    """Build a boto3 S3 client configured for Neon Object Storage."""
    cfg = settings or get_settings()
    if not cfg.s3_configured:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Neon S3 storage is not configured. Set AWS_ENDPOINT_URL_S3, "
                "AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, and S3_BUCKET_NAME."
            ),
        )

    client = boto3.client(
        "s3",
        endpoint_url=cfg.AWS_ENDPOINT_URL_S3.strip().rstrip("/"),
        aws_access_key_id=cfg.AWS_ACCESS_KEY_ID.strip(),
        aws_secret_access_key=cfg.AWS_SECRET_ACCESS_KEY.strip(),
        region_name=cfg.AWS_REGION.strip() or "ap-southeast-1",
        config=Config(
            signature_version="s3v4",
            s3={"addressing_style": "path"},
            request_checksum_calculation="when_required",
            response_checksum_validation="when_required",
            connect_timeout=10,
            read_timeout=20,
        ),
    )
    client.meta.events.register("before-send.s3.PutObject", _strip_expect_header)
    return client


def _has_valid_image_signature(data: bytes) -> bool:
    """Verify magic bytes match JPEG, PNG, WebP, AVIF, or ICO."""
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
    if data[:4] == b"\x00\x00\x01\x00":
        return True
    return False


async def validate_and_read_image(file: UploadFile) -> tuple[bytes, str, str]:
    """Validate uploaded image MIME type, byte signature, and size."""
    content_type = (file.content_type or "").lower()
    if content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported image format. Allowed formats: JPEG, PNG, WebP, AVIF, ICO.",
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
            detail="Image exceeds the maximum 4 MB file size limit.",
        )
    if not _has_valid_image_signature(data):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image file content.",
        )
    ext = ALLOWED_CONTENT_TYPES[content_type]
    normalized_mime = "image/jpeg" if content_type == "image/jpg" else content_type
    return data, normalized_mime, ext


def build_public_image_url(object_key: str, settings: Settings | None = None) -> str:
    """Return direct public bucket URL when S3_PUBLIC_ACCESS=true, otherwise API media proxy URL."""
    cfg = settings or get_settings()
    if cfg.S3_PUBLIC_ACCESS:
        endpoint = cfg.AWS_ENDPOINT_URL_S3.strip().rstrip("/")
        bucket = cfg.S3_BUCKET_NAME.strip("/")
        return f"{endpoint}/{bucket}/{object_key.lstrip('/')}"
    return f"/api/media/{object_key.lstrip('/')}"


async def upload_image(file: UploadFile, subfolder: str = "products") -> dict:
    """Validate and upload an image to Neon S3 Object Storage."""
    data, content_type, ext = await validate_and_read_image(file)
    cfg = get_settings()
    s3 = build_s3_client(cfg)

    root_folder = cfg.S3_UPLOAD_FOLDER.strip("/ ") or "evershine-jewels"
    clean_sub = "".join(ch for ch in subfolder if ch.isalnum() or ch in ("-", "_")) or "products"
    object_key = f"{root_folder}/{clean_sub}/{uuid.uuid4().hex}.{ext}"

    try:
        s3.put_object(
            Bucket=cfg.S3_BUCKET_NAME,
            Key=object_key,
            Body=data,
            ContentType=content_type,
            CacheControl="public, max-age=31536000, immutable",
        )
    except (BotoCoreError, ClientError) as exc:
        logger.exception("Neon S3 upload failed: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to upload image to Neon Object Storage.",
        ) from exc

    return {
        "image_url": build_public_image_url(object_key, cfg),
        "public_id": object_key,
        "width": None,
        "height": None,
    }


def fetch_storage_asset(object_key: str) -> tuple[bytes, str]:
    """Fetch an object stored under the app upload folder from Neon S3."""
    cfg = get_settings()
    root_folder = (cfg.S3_UPLOAD_FOLDER.strip("/ ") or "evershine-jewels") + "/"
    cleaned_key = object_key.lstrip("/")

    if ".." in cleaned_key or not cleaned_key.startswith(root_folder):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Media asset not found.",
        )

    s3 = build_s3_client(cfg)
    try:
        obj = s3.get_object(Bucket=cfg.S3_BUCKET_NAME, Key=cleaned_key)
        body = obj["Body"].read()
        content_type = obj.get("ContentType") or "application/octet-stream"
        return body, content_type
    except ClientError as exc:
        code = exc.response.get("Error", {}).get("Code", "")
        if code in ("NoSuchKey", "404"):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Media asset not found.",
            ) from exc
        logger.error("Failed reading S3 object '%s': %s", cleaned_key, exc)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to retrieve image from storage.",
        ) from exc
    except BotoCoreError as exc:
        logger.error("S3 read transport error for '%s': %s", cleaned_key, exc)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to retrieve image from storage.",
        ) from exc


def delete_storage_asset(object_key: str | None) -> bool:
    """Delete an object from Neon S3 by key with resilient error handling."""
    if not object_key:
        return True
    cfg = get_settings()
    if not cfg.s3_configured:
        logger.warning(
            "Skipping Neon S3 deletion for '%s': storage credentials not configured.",
            object_key,
        )
        return False

    try:
        s3 = build_s3_client(cfg)
        s3.delete_object(Bucket=cfg.S3_BUCKET_NAME, Key=object_key)
        return True
    except Exception as exc:
        logger.error("Neon S3 deletion failed for '%s': %s", object_key, exc)
        return False
