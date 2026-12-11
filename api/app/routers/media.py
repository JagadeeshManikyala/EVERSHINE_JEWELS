"""Public media streaming proxy for private Neon S3 object storage buckets."""

from fastapi import APIRouter, Response

from api.app.services import image_service

router = APIRouter(prefix="/api/media", tags=["Media"])


@router.get("/{object_key:path}")
def get_media_asset(object_key: str):
    """Stream an image stored in Neon S3 with aggressive edge/browser caching."""
    data, content_type = image_service.fetch_storage_asset(object_key)
    return Response(
        content=data,
        media_type=content_type,
        headers={
            "Cache-Control": "public, max-age=31536000, immutable",
        },
    )
