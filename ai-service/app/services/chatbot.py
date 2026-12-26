import re
from typing import List, Dict
from app.services.llm_client import call_llm


def _find_relevant_excerpt(pdf_context: str, query: str) -> str:
    if not pdf_context:
        return ""
    sentences = re.split(r"(?<=[.!?])\s+", pdf_context.strip())
    query_words = {w.lower() for w in re.findall(r"\b[A-Za-z]{3,}\b", query)}
    scored = []
    for s in sentences:
        s_words = {w.lower() for w in re.findall(r"\b[A-Za-z]{3,}\b", s)}
        overlap = len(query_words & s_words)
        if overlap > 0:
            scored.append((overlap, s))
    scored.sort(key=lambda x: x[0], reverse=True)
    if scored:
        return " ".join(s for _, s in scored[:3])
    return pdf_context[:450]


async def generate_chat_reply(
    message: str,
    history: List[Dict[str, str]],
    pdf_context: str = "",
    student_name: str = "Student",
) -> Dict[str, str]:
    history_text = "\n".join(f"{m['role'].capitalize()}: {m['content']}" for m in history[-6:])
    system_prompt = (
        "You are an encouraging, clear AI Academic Tutor in a Smart Learning Management System. "
        "Explain concepts step by step in simple terms. If PDF study material is provided, ground your answer in it."
    )
    prompt = f"""Student Name: {student_name}
{f"Uploaded PDF Context:\n{pdf_context[:4500]}\n" if pdf_context else ""}
Recent Conversation:
{history_text}

Student Question: {message}
"""
    llm_reply, mode = await call_llm(prompt, system_prompt=system_prompt)
    if llm_reply and mode == "live_llm":
        return {"reply": llm_reply, "mode": "live_llm"}

    # Intelligent Demo Fallback (explicitly labeled)
    excerpt = _find_relevant_excerpt(pdf_context, message)
    if excerpt:
        reply = (
            f"Hi {student_name}! Based on your uploaded PDF material, here is what I found:\n\n"
            f"> {excerpt}\n\n"
            f"**Key Takeaway:** Focus on how these concepts connect to your question (*\"{message}\"*). "
            f"Would you like me to generate a quick practice quiz on this section?\n\n"
            f"*(Demo Fallback Mode: Configure `GEMINI_API_KEY` or `OPENAI_API_KEY` in `ai-service/.env` for live LLM responses.)*"
        )
    else:
        reply = (
            f"Hi {student_name}! Great question about **\"{message}\"**.\n\n"
            f"Here is a structured way to approach this topic:\n"
            f"1. **Core Definition:** Break the concept down into its inputs, mechanism, and expected output.\n"
            f"2. **Practical Example:** Apply it to a small, concrete problem before scaling up.\n"
            f"3. **Active Recall:** Upload your lecture PDF in the **PDF Upload** page or generate a **5-question quiz** to test your understanding.\n\n"
            f"*(Demo Fallback Mode: Configure `GEMINI_API_KEY` or `OPENAI_API_KEY` in `ai-service/.env` for live LLM responses.)*"
        )

    return {"reply": reply, "mode": "demo_fallback"}
