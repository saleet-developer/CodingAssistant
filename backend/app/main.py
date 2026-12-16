
# import os

# from fastapi import FastAPI, HTTPException
# from fastapi.middleware.cors import CORSMiddleware
# from dotenv import load_dotenv
# from gradio_client import Client

# from .schemas import ChatRequest, ChatResponse

# load_dotenv()

# SPACE_ID = os.getenv("HF_SPACE_ID", "SALEETAI/Coder")
# FRONTEND_ORIGIN = os.getenv(
#     "FRONTEND_ORIGIN",
#     "http://localhost:5173"
# )

# app = FastAPI(
#     title="SaleetAI Coding Assistant API",
#     version="1.0.0"
# )

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=[FRONTEND_ORIGIN],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# client = None


# @app.on_event("startup")
# def initialize_client():
#     global client
#     try:
#         client = Client(SPACE_ID)
#         print(f"Connected to Hugging Face Space: {SPACE_ID}")
#     except Exception as exc:
#         print(f"Space connection failed: {exc}")


# @app.get("/api/health")
# def health():
#     return {
#         "status": "ok",
#         "space": SPACE_ID,
#         "connected": client is not None
#     }


# @app.post("/api/chat", response_model=ChatResponse)
# def chat(payload: ChatRequest):

#     if client is None:
#         raise HTTPException(
#             status_code=503,
#             detail="Hugging Face Space is not connected."
#         )

#     # Use the latest user message for the Space API.
#     user_message = next(
#         (
#             message.content
#             for message in reversed(payload.messages)
#             if message.role == "user"
#         ),
#         None
#     )

#     if not user_message:
#         raise HTTPException(
#             status_code=400,
#             detail="A user message is required."
#         )

#     try:
#         result = client.predict(
#             message=user_message,
#             api_name="/chat_engine"
#         )

#         reply = result if isinstance(result, str) else str(result)

#         return ChatResponse(
#             reply=reply,
#             model="SALEETAI/Coder"
#         )

#     except Exception as exc:
#         raise HTTPException(
#             status_code=502,
#             detail=f"Hugging Face inference failed: {str(exc)}"
#         )




import asyncio
import json
import os
from pathlib import Path
from typing import Any, AsyncGenerator

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from gradio_client import Client

from .schemas import ChatRequest

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

SPACE_ID = os.getenv("HF_SPACE_ID", "SALEETAI/Coder")
FRONTEND_ORIGIN = os.getenv(
    "FRONTEND_ORIGIN",
    "http://localhost:5173"
)

app = FastAPI(
    title="SaleetAI Coding Assistant",
    version="1.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = None


@app.on_event("startup")
def initialize_client():
    global client

    try:
        client = Client(SPACE_ID)
        print(f"Connected to Hugging Face Space: {SPACE_ID}")
    except Exception as exc:
        print(f"Could not connect to Space: {exc}")


@app.get("/")
def root():
    return {
        "name": "SaleetAI Coding Assistant",
        "status": "running",
        "docs": "/docs",
        "health": "/api/health"
    }


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "space": SPACE_ID,
        "connected": client is not None
    }


def extract_text(output: Any) -> str:
    """Extract the text from a Gradio endpoint output."""

    if isinstance(output, (tuple, list)):
        if not output:
            return ""
        output = output[0]

    if isinstance(output, dict):
        for key in ("text", "reply", "response", "message"):
            if key in output:
                return str(output[key])

    return str(output) if output is not None else ""


async def stream_gradio_job(
    message: str
) -> AsyncGenerator[str, None]:
    """
    Submit a Gradio job and forward its outputs as SSE events.

    Generator endpoints can provide multiple intermediate outputs.
    Ordinary endpoints provide only their final output.
    """

    if client is None:
        yield f"data: {json.dumps({'error': 'Hugging Face Space is not connected.'})}\n\n"
        return

    try:
        # submit() returns a Job without waiting for inference to finish.
        job = await asyncio.to_thread(
            client.submit,
            message=message,
            api_name="/chat_engine"
        )

        processed_count = 0
        last_snapshot = ""
        accumulated_text = ""

        while True:
            outputs = await asyncio.to_thread(job.outputs)

            # Process only outputs that have not been seen yet.
            for output in outputs[processed_count:]:
                current = extract_text(output)
                delta = ""

                # Some generator functions return cumulative text.
                # Others return separate chunks.
                if current.startswith(last_snapshot):
                    delta = current[len(last_snapshot):]
                    last_snapshot = current
                    accumulated_text = current
                else:
                    delta = current
                    accumulated_text += delta
                    last_snapshot = ""

                if delta:
                    event = json.dumps({"delta": delta})
                    yield f"data: {event}\n\n"

            processed_count = len(outputs)

            is_done = await asyncio.to_thread(job.done)

            if is_done:
                # Capture any output emitted immediately before completion.
                final_outputs = await asyncio.to_thread(job.outputs)

                for output in final_outputs[processed_count:]:
                    current = extract_text(output)

                    if current.startswith(last_snapshot):
                        delta = current[len(last_snapshot):]
                        accumulated_text = current
                        last_snapshot = current
                    else:
                        delta = current
                        accumulated_text += delta
                        last_snapshot = ""

                    if delta:
                        event = json.dumps({"delta": delta})
                        yield f"data: {event}\n\n"

                # Propagate any remote Gradio job error.
                await asyncio.to_thread(job.result)

                yield f"data: {json.dumps({'done': True})}\n\n"
                break

            await asyncio.sleep(0.12)

    except Exception as exc:
        error_event = json.dumps({
            "error": str(exc)
        })
        yield f"data: {error_event}\n\n"


@app.post("/api/chat/stream")
async def chat_stream(payload: ChatRequest):
    if client is None:
        raise HTTPException(
            status_code=503,
            detail="Hugging Face Space is not connected."
        )

    user_message = next(
        (
            message.content
            for message in reversed(payload.messages)
            if message.role == "user"
        ),
        None
    )

    if not user_message:
        raise HTTPException(
            status_code=400,
            detail="A user message is required."
        )

    return StreamingResponse(
        stream_gradio_job(user_message),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )
