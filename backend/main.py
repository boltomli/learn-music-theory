"""FastAPI backend for the Music Theory Learning Website.

This backend provides optional enhanced features (dynamic chord identification,
scale detection, random quiz generation, etc.) on top of the static-first
frontend. When the backend is unavailable, the frontend gracefully degrades
using pre-computed static data.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Music Theory Learning API",
    description="Optional backend for dynamic music theory features",
    version="0.1.0",
)

# CORS — allow the Vite dev server on localhost:3000
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
async def health():
    """Health check endpoint used by the frontend to detect backend availability."""
    return {"status": "ok"}
