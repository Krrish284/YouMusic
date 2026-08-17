from pydantic import BaseModel, EmailStr, Field
from datetime import datetime


class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    user: UserResponse
    message: str = "OK"


class SearchResult(BaseModel):
    id: str
    title: str
    url: str
    thumbnail: str | None = None
    duration: int | None = None
    channel: str | None = None
    view_count: int | None = None


class SearchResponse(BaseModel):
    query: str
    results: list[SearchResult]


class StreamRequest(BaseModel):
    video_url: str
    format_id: str = "best[ext=mp4]/best"


class DownloadLogResponse(BaseModel):
    id: str
    video_url: str
    title: str
    thumbnail: str | None = None
    duration: int | None = None
    format_id: str
    created_at: datetime

    class Config:
        from_attributes = True


class HealthResponse(BaseModel):
    status: str
    version: str
