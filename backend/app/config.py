import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    MONGO_URI: str = os.getenv("MONGO_URI", "mongodb://mongo:27017")
    MONGO_DB_NAME: str = os.getenv("MONGO_DB_NAME", "matchly")
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://redis:6379/0")
    EMBEDDING_MODEL: str = "models/gemini-embedding-001"
    GENERATION_MODEL: str = "models/gemini-3.5-flash-lite"
    CACHE_TTL_SECONDS: int = 60 * 60 * 24 * 7  # 7 days
    JWT_SECRET: str = os.getenv("JWT_SECRET", "dev-secret-change-in-prod")
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_HOURS: int = 24


settings = Settings()
