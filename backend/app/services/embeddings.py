import hashlib
import json
from typing import List

import google.generativeai as genai
import numpy as np

from app.config import settings
from app.database import redis_client

genai.configure(api_key=settings.GEMINI_API_KEY)


def _hash_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


async def get_embedding(text: str, task_type: str = "retrieval_document") -> List[float]:
    """Return an embedding for `text`, using Redis as a cache so we never
    pay to re-embed the same resume/JD text twice.

    Redis is treated as optional: if it's unreachable (e.g. not configured
    yet, or down), we log a warning and fall back to calling Gemini directly
    instead of crashing the request. Caching is a performance optimization,
    not a hard dependency."""
    cache_key = f"embedding:{task_type}:{_hash_text(text)}"

    try:
        cached = await redis_client.get(cache_key)
        if cached:
            return json.loads(cached)
    except Exception as exc:  # redis down/unreachable
        print(f"[warn] Redis GET failed, skipping cache: {exc}")

    result = genai.embed_content(
        model=settings.EMBEDDING_MODEL,
        content=text,
        task_type=task_type,
    )
    embedding = result["embedding"]

    try:
        await redis_client.set(cache_key, json.dumps(embedding), ex=settings.CACHE_TTL_SECONDS)
    except Exception as exc:  # redis down/unreachable
        print(f"[warn] Redis SET failed, skipping cache: {exc}")

    return embedding


def cosine_similarity(vec_a: List[float], vec_b: List[float]) -> float:
    a = np.array(vec_a)
    b = np.array(vec_b)
    denom = (np.linalg.norm(a) * np.linalg.norm(b))
    if denom == 0:
        return 0.0
    return float(np.dot(a, b) / denom)
