# from pydantic import BaseModel, Field

# class ChatMessage(BaseModel):
#     role: str = Field(pattern="^(user|assistant)$")
#     content: str = Field(min_length=1, max_length=20000)

# class ChatRequest(BaseModel):
#     messages: list[ChatMessage] = Field(min_length=1, max_length=30)
#     temperature: float = Field(default=0.4, ge=0.0, le=1.5)
#     max_tokens: int = Field(default=1200, ge=64, le=4096)

# class ChatResponse(BaseModel):
#     reply: str
#     model: str



from typing import Literal

from pydantic import BaseModel, Field


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    messages: list[ChatMessage]
    temperature: float = Field(default=0.4, ge=0, le=2)
    max_tokens: int = Field(default=1000, ge=1, le=8192)


class ChatResponse(BaseModel):
    reply: str
    model: str
