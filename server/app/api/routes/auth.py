from datetime import datetime, timedelta, timezone
from typing import Optional

import jwt
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, Field

from app.core.config import settings
from app.services.data_store import store, verify_password

router = APIRouter()
security = HTTPBearer()


class LoginRequest(BaseModel):
    email: str
    password: str


class RegisterRequest(BaseModel):
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$", max_length=254)
    password: str
    fullName: str = Field(min_length=1, max_length=100)


class UpdateProfileRequest(BaseModel):
    fullName: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None


class ChangePasswordRequest(BaseModel):
    currentPassword: str
    newPassword: str


def create_token(user_id: int, role: str) -> str:
    payload = {
        "sub": str(user_id),
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=12),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm="HS256")


def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, settings.jwt_secret, algorithms=["HS256"])
    except jwt.PyJWTError as exc:
        raise HTTPException(status_code=401, detail="Token không hợp lệ") from exc
    user = store.get_user(int(payload["sub"]))
    if not user:
        raise HTTPException(status_code=401, detail="Người dùng không tồn tại")
    return user


def serialize_user(user):
    return {
        "id": user.id,
        "email": user.email,
        "fullName": user.full_name,
        "role": user.role,
        "createdAt": user.created_at,
        "points": getattr(user, 'points', 0),
        "addresses": getattr(user, 'addresses', []),
    }


def require_admin(current_user=Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Chỉ quản trị viên mới có quyền truy cập")
    return current_user


@router.post("/login")
async def login(payload: LoginRequest):
    user = store.find_user_by_email(payload.email)
    if not user or not verify_password(payload.password, user.password):
        raise HTTPException(status_code=400, detail="Email hoặc mật khẩu không đúng")
    token = create_token(user.id, user.role)
    return {"token": token, "user": serialize_user(user)}


@router.post("/register")
async def register(payload: RegisterRequest):
    if store.find_user_by_email(payload.email):
        raise HTTPException(status_code=400, detail="Email đã được sử dụng")
    if len(payload.password) < 6:
        raise HTTPException(status_code=400, detail="Mật khẩu phải có ít nhất 6 ký tự")
    if not payload.fullName.strip():
        raise HTTPException(status_code=400, detail="Họ tên không được để trống")
    user = store.create_user(payload.email.strip().lower(), payload.password, payload.fullName.strip(), "user")
    token = create_token(user.id, user.role)
    return {"token": token, "user": serialize_user(user)}


@router.get("/me")
async def me(current_user=Depends(get_current_user)):
    return serialize_user(current_user)


@router.put("/profile")
async def update_profile(payload: UpdateProfileRequest, current_user=Depends(get_current_user)):
    user = store.update_user(current_user.id, full_name=payload.fullName)
    if not user:
        raise HTTPException(status_code=404, detail="Không tìm thấy người dùng")
    return serialize_user(user)

@router.put("/me")
async def update_me(payload: UpdateProfileRequest, current_user=Depends(get_current_user)):
    user = store.update_user_profile(current_user.id, full_name=payload.fullName, phone=payload.phone, address=payload.address)
    if not user:
        raise HTTPException(status_code=404, detail="Không tìm thấy người dùng")
    return serialize_user(user)


@router.put("/change-password")
async def change_password(payload: ChangePasswordRequest, current_user=Depends(get_current_user)):
    if not verify_password(payload.currentPassword, current_user.password):
        raise HTTPException(status_code=400, detail="Mật khẩu hiện tại không đúng")
    if len(payload.newPassword) < 6:
        raise HTTPException(status_code=400, detail="Mật khẩu mới phải có ít nhất 6 ký tự")
    store.change_user_password(current_user.id, payload.newPassword)
    return {"message": "Đổi mật khẩu thành công"}

@router.put("/me/password")
async def change_me_password(payload: ChangePasswordRequest, current_user=Depends(get_current_user)):
    if not verify_password(payload.currentPassword, current_user.password):
        raise HTTPException(status_code=400, detail="Mật khẩu hiện tại không đúng")
    if len(payload.newPassword) < 6:
        raise HTTPException(status_code=400, detail="Mật khẩu mới phải có ít nhất 6 ký tự")
    store.change_user_password(current_user.id, payload.newPassword)
    return {"message": "Đổi mật khẩu thành công"}
