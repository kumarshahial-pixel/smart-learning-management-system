import httpx
from typing import Optional, Tuple
from app.config import settings


async def call_llm(prompt: str, system_prompt: str = "") -> Tuple[Optional[str], str]:
    """
    Calls Gemini or OpenAI REST API when configured via environment variables.
    Returns (response_text, mode) where mode is 'live_llm' or 'demo_fallback'.
    """
    if settings.GEMINI_API_KEY and (settings.LLM_PROVIDER == "gemini" or not settings.OPENAI_API_KEY):
        try:
            url = (
                f"https://generativelanguage.googleapis.com/v1beta/models/"
                f"{settings.GEMINI_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
            )
            full_prompt = f"{system_prompt}\n\n{prompt}".strip() if system_prompt else prompt
            payload = {
                "contents": [{"parts": [{"text": full_prompt}]}],
                "generationConfig": {"temperature": 0.4},
            }
            async with httpx.AsyncClient(timeout=30.0) as client:
                resp = await client.post(url, json=payload)
                if resp.status_code == 200:
                    data = resp.json()
                    text = (
                        data.get("candidates", [{}])[0]
                        .get("content", {})
                        .get("parts", [{}])[0]
                        .get("text", "")
                    )
                    if text:
                        return text, "live_llm"
        except Exception:
            pass

    if settings.OPENAI_API_KEY:
        try:
            url = "https://api.openai.com/v1/chat/completions"
            headers = {"Authorization": f"Bearer {settings.OPENAI_API_KEY}"}
            messages = []
            if system_prompt:
                messages.append({"role": "system", "content": system_prompt})
            messages.append({"role": "user", "content": prompt})
            payload = {
                "model": settings.OPENAI_MODEL,
                "messages": messages,
                "temperature": 0.4,
            }
            async with httpx.AsyncClient(timeout=30.0) as client:
                resp = await client.post(url, headers=headers, json=payload)
                if resp.status_code == 200:
                    data = resp.json()
                    text = data["choices"][0]["message"]["content"]
                    if text:
                        return text, "live_llm"
        except Exception:
            pass

    return None, "demo_fallback"
