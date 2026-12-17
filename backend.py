import os
import re
from typing import Literal
from urllib.parse import quote
from urllib.request import urlopen
import json

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from chatSystem.embaddingText import vector_store_transcript
from chatSystem.generation import generate_answer
from chatSystem.retriever import data_retriever
from chatSystem.text_splitter import split_text
from chatSystem.transcript_loader import load_transcript

load_dotenv()

app = FastAPI(
    title="YTWali API",
    description="FastAPI integration for the YouTube transcript RAG application.",
)

cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in cors_origins if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

active_session = {
    "video_id": None,
    "language": None,
    "title": None,
    "retriever": None,
}


class VideoRequest(BaseModel):
    video_id: str = Field(min_length=1, max_length=200)


class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)


class StatusResponse(BaseModel):
    status: Literal["ready", "empty"]


def extract_video_id(value: str) -> str:
    text = value.strip()
    if re.fullmatch(r"[A-Za-z0-9_-]{11}", text):
        return text

    patterns = [
        r"(?:youtu\.be/)([A-Za-z0-9_-]{11})",
        r"(?:youtube\.com/watch\?[^#\s]*v=)([A-Za-z0-9_-]{11})",
        r"(?:youtube\.com/embed/)([A-Za-z0-9_-]{11})",
        r"(?:youtube\.com/shorts/)([A-Za-z0-9_-]{11})",
        r"(?:youtube\.com/live/)([A-Za-z0-9_-]{11})",
    ]
    for pattern in patterns:
        match = re.search(pattern, text)
        if match:
            return match.group(1)

    raise HTTPException(
        status_code=422,
        detail="Enter a valid 11-character YouTube video ID or supported YouTube URL.",
    )


def fetch_video_title(video_id: str) -> str | None:
    url = f"https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v={quote(video_id)}&format=json"
    try:
        with urlopen(url, timeout=5) as response:
            data = json.loads(response.read().decode("utf-8"))
        title = data.get("title")
        return title if isinstance(title, str) and title.strip() else None
    except Exception:
        return None


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/videos/process")
def process_video(request: VideoRequest):
    try:
        video_id = extract_video_id(request.video_id)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=422, detail="Invalid YouTube input.") from exc

    result = load_transcript(video_id)
    if not result:
        raise HTTPException(
            status_code=404,
            detail="A transcript is unavailable. Try a video with English or Hindi captions.",
        )

    transcript, language = result
    chunks = split_text(transcript, 1000, 200)
    if not chunks:
        raise HTTPException(
            status_code=422,
            detail="The transcript could not be split into usable text.",
        )

    try:
        vector_store = vector_store_transcript(chunks)
        retriever = data_retriever(vector_store)
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail="The transcript was loaded, but its search index could not be created.",
        ) from exc

    title = fetch_video_title(video_id)
    active_session.update(
        {
            "video_id": video_id,
            "language": language,
            "title": title,
            "retriever": retriever,
        }
    )

    return {
        "videoId": video_id,
        "title": title,
        "language": language,
        "status": "ready",
        "thumbnailUrl": f"https://i.ytimg.com/vi/{video_id}/hqdefault.jpg",
        "embedUrl": f"https://www.youtube.com/embed/{video_id}",
        "chunkCount": len(chunks),
        "completedSteps": [
            "Fetching transcript",
            "Splitting transcript into chunks",
            "Generating embeddings",
            "Creating vector store",
            "Preparing AI chat",
        ],
    }


@app.post("/api/chat")
def chat(request: ChatRequest):
    retriever = active_session.get("retriever")
    if not retriever or not active_session.get("video_id"):
        raise HTTPException(
            status_code=409,
            detail="Process a YouTube video before asking questions.",
        )

    try:
        relevant_docs = retriever.invoke(request.question)
        context = "\n\n".join(doc.page_content for doc in relevant_docs)
        if not context.strip():
            raise HTTPException(
                status_code=404,
                detail="No relevant transcript context was found for this question.",
            )
        answer = generate_answer(context, request.question)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail="The answer could not be generated. Check the Groq API configuration.",
        ) from exc

    return {
        "answer": answer,
        "videoId": active_session["video_id"],
        "contextBased": True,
    }


@app.post("/api/reset")
def reset() -> StatusResponse:
    active_session.update(
        {
            "video_id": None,
            "language": None,
            "title": None,
            "retriever": None,
        }
    )
    return {"status": "empty"}
