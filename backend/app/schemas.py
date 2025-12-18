from pydantic import BaseModel, EmailStr
from typing import Optional

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str

class UserResponse(BaseModel):
    id: int
    email: EmailStr
    role: str

class ItemCreate(BaseModel):
    title: str
    body: Optional[str] = None

class ItemResponse(BaseModel):
    id: int
    title: str
    body: Optional[str] = None
    owner_id: int
