import uuid
from pydantic import BaseModel, EmailStr
from fastapi import APIRouter, HTTPException, status, Depends

from database import create_user, get_user_by_email
from services.auth import hash_password, verify_password, create_access_token, get_current_user

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

class SignupRequest(BaseModel):
    name: str
    email: EmailStr
    password: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

@router.post("/signup")
def signup(payload: SignupRequest):
    """Register a new user account."""
    if len(payload.password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 6 characters long.",
        )

    clean_email = payload.email.lower().strip()
    existing_user = get_user_by_email(clean_email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists.",
        )

    user_id = "usr_" + uuid.uuid4().hex[:12]
    hashed_pwd = hash_password(payload.password)
    user = create_user(user_id, payload.name.strip(), clean_email, hashed_pwd)

    token = create_access_token({"sub": user_id, "email": clean_email})
    return {
        "success": True,
        "token": token,
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
        },
    }

@router.post("/login")
def login(payload: LoginRequest):
    """Authenticate user with email and password."""
    clean_email = payload.email.lower().strip()
    user = get_user_by_email(clean_email)
    if not user or not verify_password(payload.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = create_access_token({"sub": user["id"], "email": clean_email})
    return {
        "success": True,
        "token": token,
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
        },
    }

@router.get("/me")
def get_me(current_user: dict = Depends(get_current_user)):
    """Retrieve currently authenticated user profile."""
    return {
        "success": True,
        "user": current_user,
    }
