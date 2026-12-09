from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field


class Project(BaseModel):
    id: str
    title: str
    window_label: str
    short_description: str
    long_description: str
    tech: List[str]
    live_url: Optional[str] = None
    github_url: Optional[str] = None
    image: Optional[str] = None
    category: Optional[str] = "all"


class ContactMessage(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    message: str = Field(..., min_length=1, max_length=5000)
    subject: Optional[str] = Field(default="Portfolio Contact Inquiry", max_length=200)


class ContactResponse(BaseModel):
    status: str
    message: str
    submission_id: Optional[int] = None
