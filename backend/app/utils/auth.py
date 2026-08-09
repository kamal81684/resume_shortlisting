from fastapi import Header
from sqlalchemy.orm import Session

from app.config.database import SessionLocal
from app.models.user import User
from app.utils.security import verify_access_token


def get_current_user(
    authorization: str,
    db: Session
):

    token = authorization.replace("Bearer ", "")

    payload = verify_access_token(token)

    if payload is None:
        return None

    user = db.query(User).filter(
        User.id == payload["user_id"]
    ).first()

    return user