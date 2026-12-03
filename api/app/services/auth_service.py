"""Authentication business logic."""

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from api.app.core.security import verify_password
from api.app.models.admin import Admin


def authenticate_admin(db: Session, email: str, password: str) -> Admin:
    """Validate admin email and password without leaking account existence."""
    normalized_email = email.strip().lower()
    admin = db.scalar(select(Admin).where(Admin.email == normalized_email))
    if not admin or not verify_password(password, admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    if not admin.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin account is disabled.",
        )
    return admin
