import json
import re
from typing import List, Dict, Any
from app.services.llm_client import call_llm


def _extract_key_sentences(text: str, limit: int = 12) -> List[str]:
    if not text or not text.strip():
        return []
    raw = re.split(r"(?<=[.!?])\s+", text.strip())
    sentences = [s.strip() for s in raw if 35 <= len(s.strip()) <= 260]
    return sentences[:limit]


def _extract_keywords(sentence: str) -> List[str]:
    stopwords = {
        "which", "their", "there", "these", "those", "about", "where", "while",
        "using", "through", "between", "because", "should", "could", "would",
        "other", "after", "before", "under", "above", "every", "being", "having",
    }
    words = re.findall(r"\b[A-Za-z][A-Za-z0-9-]{4,}\b", sentence)
    return [w for w in words if w.lower() not in stopwords]


def _build_fallback_questions(
    text: str,
    topic: str,
    difficulty: str,
    num_questions: int,
    question_types: List[str],
) -> List[Dict[str, Any]]:
    sentences = _extract_key_sentences(text, limit=max(num_questions * 2, 10))
    types = question_types if question_types else ["mcq", "true_false", "short_answer"]
    questions: List[Dict[str, Any]] = []

    if not sentences:
        sentences = [
            f"{topic} involves structured problem solving, foundational theory, and practical application.",
            f"In {difficulty} level {topic}, evaluating trade-offs and core principles improves accuracy.",
            f"Consistent practice and active recall in {topic} strengthen long-term retention.",
            f"Analyzing edge cases and verifying assumptions is essential when studying {topic}.",
            f"Breaking complex {topic} concepts into smaller modules accelerates mastery.",
        ]

    for i in range(num_questions):
        q_type = types[i % len(types)]
        sent = sentences[i % len(sentences)]
        keywords = _extract_keywords(sent)
        target_kw = keywords[0] if keywords else topic.split()[0]

        if q_type == "mcq":
            masked = re.sub(rf"\b{re.escape(target_kw)}\b", "______", sent, count=1)
            if masked == sent:
                masked = f"Which concept best completes this statement from {topic}: {sent[:110]}...?"
            else:
                masked = f"Fill in the blank based on the study material: \"{masked}\""

            distractors = [w for w in keywords[1:4] if w.lower() != target_kw.lower()]
            defaults = ["Optimization", "Abstraction", "Validation", "Architecture"]
            for d in defaults:
                if len(distractors) < 3 and d.lower() != target_kw.lower():
                    distractors.append(d)
            options = [target_kw] + distractors[:3]
            # Deterministic rotation so correct answer isn't always index 0
            shift = i % len(options)
            options = options[shift:] + options[:shift]

            questions.append({
                "questionText": masked,
                "type": "mcq",
                "options": options,
                "correctAnswer": target_kw,
                "explanation": f"From the source material: \"{sent}\"",
                "topic": topic,
            })

        elif q_type == "true_false":
            is_true = i % 2 == 0
            if is_true:
                statement = sent
                correct = "True"
                explanation = f"This statement is directly supported by the study material: \"{sent}\""
            else:
                statement = f"Falsehood check: {topic} completely avoids {target_kw} in all scenarios."
                correct = "False"
                explanation = f"The material actually highlights {target_kw}: \"{sent}\""

            questions.append({
                "questionText": f"True or False: {statement}",
                "type": "true_false",
                "options": ["True", "False"],
                "correctAnswer": correct,
                "explanation": explanation,
                "topic": topic,
            })

        else:
            questions.append({
                "questionText": f"Briefly explain the significance of '{target_kw}' in {topic} based on your study material.",
                "type": "short_answer",
                "options": [],
                "correctAnswer": f"{target_kw} {keywords[1] if len(keywords) > 1 else topic}".strip(),
                "explanation": f"Key reference from material: \"{sent}\"",
                "topic": topic,
            })

    return questions


async def generate_quiz_questions(
    text: str,
    topic: str,
    difficulty: str,
    num_questions: int,
    question_types: List[str],
) -> Dict[str, Any]:
    types_str = ", ".join(question_types)
    context_snippet = (text or "")[:6000]

    prompt = f"""
Generate exactly {num_questions} quiz questions on the topic "{topic}" at "{difficulty}" difficulty.
Allowed question types (distribute across these): {types_str}.
Source study material:
\"\"\"
{context_snippet if context_snippet else f"General academic knowledge on {topic}"}
\"\"\"

Return ONLY valid JSON array of objects with these exact keys:
- questionText (string)
- type ("mcq" | "true_false" | "short_answer")
- options (array of 4 strings for mcq, ["True", "False"] for true_false, [] for short_answer)
- correctAnswer (string matching one option for mcq/true_false, or concise key phrase for short_answer)
- explanation (string)
- topic (string, concise subtopic name)
"""
    raw_response, mode = await call_llm(
        prompt,
        system_prompt="You are an expert academic assessment generator. Output strict JSON only.",
    )

    if raw_response and mode == "live_llm":
        try:
            cleaned = re.sub(r"^```json\s*|\s*```$", "", raw_response.strip(), flags=re.MULTILINE)
            parsed = json.loads(cleaned)
            if isinstance(parsed, list) and len(parsed) > 0:
                return {"questions": parsed[:num_questions], "mode": "live_llm"}
        except Exception:
            pass

    fallback_questions = _build_fallback_questions(
        text=text or "",
        topic=topic or "General Study",
        difficulty=difficulty,
        num_questions=num_questions,
        question_types=question_types,
    )
    return {"questions": fallback_questions, "mode": "demo_fallback"}
