from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from app.api.routes.auth import require_admin
from app.services.chatbot import chat_engine

router = APIRouter()


class TrainRequest(BaseModel):
    texts: list[str]


class AskRequest(BaseModel):
    question: str


class QueryRequest(BaseModel):
    question: str


@router.post("/train")
async def train(payload: TrainRequest, _admin=Depends(require_admin)):
    return await chat_engine.train(payload.texts)


@router.post("/ask")
async def ask(payload: AskRequest):
    return await chat_engine.ask(payload.question)


@router.post("/query")
async def query(payload: QueryRequest):
    async def stream():
        async for chunk in chat_engine.stream_answer(payload.question):
            yield chunk

    return StreamingResponse(stream(), media_type="text/plain; charset=utf-8")
