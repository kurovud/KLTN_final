import os

from pydantic import BaseModel


def _split_env(value: str | None) -> list[str]:
    if not value:
        return ["http://localhost:5173"]
    return [item.strip() for item in value.split(",") if item.strip()]


class Settings(BaseModel):
    postgres_url: str = os.getenv(
        "POSTGRES_URL", "postgresql+asyncpg://techshop:techshop@postgres:5432/techshop"
    )
    mongo_url: str = os.getenv("MONGO_URL", "mongodb://mongo:27017/techshop")
    jwt_secret: str = os.getenv("JWT_SECRET", "dev-secret")
    llm_provider: str = os.getenv("LLM_PROVIDER", "local")
    openai_api_key: str | None = os.getenv("OPENAI_API_KEY")
    openai_model: str = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    gemini_api_key: str | None = os.getenv("GEMINI_API_KEY")
    gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
    cors_origins: list[str] = _split_env(os.getenv("CORS_ORIGINS"))


settings = Settings()
