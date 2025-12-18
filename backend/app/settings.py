from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    ENV: str = "dev"
    # For demo simplicity we default to SQLite; you can switch to Postgres by setting DATABASE_URL
    DATABASE_URL: str = "sqlite:///./app.db"
    JWT_SECRET: str = "change-me-in-prod"
    JWT_ALG: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # CORS for local dev (frontend)
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000,http://localhost:8080"

settings = Settings()
