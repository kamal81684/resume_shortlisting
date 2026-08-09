from fastapi import APIRouter, Depends, Header
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserLogin
from app.utils.security import hash_password, verify_password, create_access_token
from app.utils.auth import get_current_user


router = APIRouter()


@router.post("/signup")
def signup(user: UserCreate, db: Session = Depends(get_db)):

    existing_user = db.query(User).filter(User.email == user.email).first()
    if existing_user:
        return {
            "message": "User with this email already exists"
        }

    hashed_password = hash_password(user.password)

    new_user = User(
        name=user.name,
        email=user.email,
        password=hashed_password
    )

    db.add(new_user)
    db.commit()

    return {
        "message": "User created successfully"
    }

@router.post("/login")
def login(user: UserLogin, db: Session = Depends(get_db)):

    db_user = db.query(User).filter(User.email == user.email).first()

    if not db_user:
        return {
            "message": "Invalid email or password"
        }

    if not verify_password(user.password, db_user.password):
        return {
            "message": "Invalid email or password"
        }

    token = create_access_token({"user_id": db_user.id})

    return {
        "access_token": token,
        "token_type": "bearer"
    }

@router.get("/profile")
def profile(
    authorization: str = Header(),
    db: Session = Depends(get_db)
):

    user = get_current_user(
        authorization,
        db
    )

    if user is None:
        return {
            "message": "Unauthorized"
        }

    return {
        "id": user.id,
        "name": user.name,
        "email": user.email
    }