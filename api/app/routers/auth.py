"""Admin authentication router using HttpOnly JWT cookies."""

from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from api.app.core.config import get_settings
from api.app.core.security import (
    clear_auth_cookie,
    create_access_token,
    set_auth_cookie,
)
from api.app.database.session import get_db
from api.app.middleware.deps import get_current_admin
from api.app.models.admin import Admin
from api.app.schemas.auth import AdminResponse, AuthSessionResponse, LoginRequest
from api.app.schemas.common import MessageResponse
from api.app.services.auth_service import authenticate_admin

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/login", response_model=AuthSessionResponse)
def login(
    payload: LoginRequest,
    response: Response,
    db: Session = Depends(get_db),
):
    """Authenticate an admin user and set an HttpOnly JWT cookie."""
    admin = authenticate_admin(db, payload.email, payload.password)
    settings = get_settings()
    token = create_access_token(
        subject=admin.id,
        extra_claims={"email": admin.email},
        settings=settings,
    )
    set_auth_cookie(response, token, settings=settings)
    return AuthSessionResponse(
        admin=AdminResponse.model_validate(admin),
        message="Login successful.",
    )


@router.get("/me", response_model=AdminResponse)
def get_me(current_admin: Admin = Depends(get_current_admin)):
    """Return the currently authenticated admin profile."""
    return AdminResponse.model_validate(current_admin)


@router.post("/logout", response_model=MessageResponse)
def logout(response: Response):
    """Clear the admin authentication cookie."""
    clear_auth_cookie(response)
    return MessageResponse(message="Logged out successfully.")
