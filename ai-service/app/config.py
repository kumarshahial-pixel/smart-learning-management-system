import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    PORT: int = int(os.getenv("PORT", "8000"))
    LLM_PROVIDER: str = os.getenv("LLM_PROVIDER", "gemini").lower()
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "").strip()
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "").strip()
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")
    OPENAI_MODEL: str = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

    @property
    def has_live_llm(self) -> bool:
        if self.LLM_PROVIDER == "openai" and self.OPENAI_API_KEY:
            return True
        if self.LLM_PROVIDER == "gemini" and self.GEMINI_API_KEY:
            return True
        return bool(self.GEMINI_API_KEY or self.OPENAI_API_KEY)

settings = Settings()
