import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import Cookie, Depends, Header, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.models import AuditLog, Device, User, UserSession

ph = PasswordHasher()  # Argon2id defaults in argon2-cffi
SESSION_COOKIE_NAME = "jr_session"


def hash_password(password: str) -> str:
    return ph.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return ph.verify(password_hash, password)
    except VerifyMismatchError:
        return False


def hash_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def hash_ip(ip_address: str) -> str:
    salt = get_settings().ip_hash_salt.encode("utf-8")
    return hmac.new(salt, ip_address.encode("utf-8"), hashlib.sha256).hexdigest()[:24]


def generate_device_api_key() -> tuple[str, str]:
    raw_key = f"jr_dev_{secrets.token_urlsafe(24)}"
    return raw_key, hash_token(raw_key)


def create_user_session(db: Session, user: User) -> str:
    settings = get_settings()
    raw_token = secrets.token_urlsafe(32)
    now = datetime.now(timezone.utc)
    sess = UserSession(
        token_hash=hash_token(raw_token),
        user_id=user.id,
        expires_at=now + timedelta(minutes=settings.session_ttl_minutes),
        last_active_at=now,
    )
    db.add(sess)
    db.commit()
    return raw_token


def revoke_session(db: Session, raw_token: str | None) -> None:
    if not raw_token:
        return
    token_hash = hash_token(raw_token)
    sess = db.query(UserSession).filter(UserSession.token_hash == token_hash).first()
    if sess:
        db.delete(sess)
        db.commit()


def record_audit(
    db: Session,
    *,
    user_id: int | None,
    action: str,
    target: str,
    ip_address: str,
) -> None:
    db.add(
        AuditLog(
            user_id=user_id,
            action=action,
            target=target,
            ip_hash=hash_ip(ip_address),
        )
    )
    db.commit()


def get_current_user_optional(
    db: Session = Depends(get_db),
    jr_session: str | None = Cookie(default=None, alias=SESSION_COOKIE_NAME),
) -> User | None:
    if not jr_session:
        return None
    settings = get_settings()
    now = datetime.now(timezone.utc)
    token_hash = hash_token(jr_session)
    sess = db.query(UserSession).filter(UserSession.token_hash == token_hash).first()
    if not sess:
        return None

    expires = sess.expires_at.replace(tzinfo=timezone.utc) if sess.expires_at.tzinfo is None else sess.expires_at
    last_active = (
        sess.last_active_at.replace(tzinfo=timezone.utc)
        if sess.last_active_at.tzinfo is None
        else sess.last_active_at
    )
    if expires < now or (now - last_active) > timedelta(minutes=settings.session_idle_minutes):
        db.delete(sess)
        db.commit()
        return None

    sess.last_active_at = now
    db.commit()
    return db.query(User).filter(User.id == sess.user_id).first()


def require_roles(*roles: str):
    def _dependency(user: User | None = Depends(get_current_user_optional)) -> User:
        if user is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required")
        if user.role not in roles:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions")
        return user

    return _dependency


def verify_device_key(
    request: Request,
    db: Session = Depends(get_db),
    x_device_key: str | None = Header(default=None),
) -> Device:
    if not x_device_key:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing device API key")
    key_hash = hash_token(x_device_key)
    devices = db.query(Device).all()
    for dev in devices:
        if hmac.compare_digest(dev.api_key_hash, key_hash):
            return dev
    record_audit(
        db,
        user_id=None,
        action="DEVICE_AUTH_FAILED",
        target="ingest",
        ip_address=request.client.host if request.client else "unknown",
    )
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid device API key")
