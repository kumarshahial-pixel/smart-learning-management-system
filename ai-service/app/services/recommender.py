from typing import List, Dict, Any
from collections import defaultdict


def build_recommendations(
    quiz_attempts: List[Dict[str, Any]],
    enrollments: List[Dict[str, Any]],
    available_courses: List[Dict[str, Any]],
) -> Dict[str, Any]:
    topic_scores = defaultdict(list)

    for attempt in quiz_attempts:
        pct = attempt.get("percentage", 0)
        for wt in attempt.get("weakTopics", []):
            topic_scores[wt].append(max(0, pct - 15))
        for st in attempt.get("strongTopics", []):
            topic_scores[st].append(min(100, pct + 10))

    weak_topics = []
    for topic, scores in topic_scores.items():
        avg = round(sum(scores) / len(scores), 1)
        if avg < 75:
            weak_topics.append({
                "topic": topic,
                "averageScore": avg,
                "attempts": len(scores),
            })
    weak_topics.sort(key=lambda x: x["averageScore"])

    recommended_courses = []
    weak_keywords = " ".join(w["topic"].lower() for w in weak_topics)

    for course in available_courses:
        if course.get("isEnrolled"):
            continue
        title_lower = course.get("title", "").lower()
        tags_lower = " ".join(course.get("tags", [])).lower()
        cat_lower = course.get("category", "").lower()

        matched_weak = any(
            word in (title_lower + " " + tags_lower + " " + cat_lower)
            for word in weak_keywords.split()
            if len(word) > 3
        )

        if matched_weak:
            recommended_courses.append({
                "course_id": course["id"],
                "reason": "Targets weak topics identified in your recent quiz attempts.",
                "priority": "high",
            })
        else:
            recommended_courses.append({
                "course_id": course["id"],
                "reason": f"Expands your skills in {course.get('category', 'core subjects')}.",
                "priority": "medium",
            })

    study_suggestions = []
    if weak_topics:
        top_weak = weak_topics[0]["topic"]
        study_suggestions.append({
            "title": f"Review Weak Topic: {top_weak}",
            "description": f"Your recent accuracy on {top_weak} is {weak_topics[0]['averageScore']}%. Re-read notes or ask the AI Tutor for a step-by-step breakdown.",
            "actionType": "chatbot",
        })
    if len(quiz_attempts) < 3:
        study_suggestions.append({
            "title": "Build Assessment History",
            "description": "Complete at least 3 quizzes so the ML Performance Predictor can calibrate your learning trend with higher confidence.",
            "actionType": "quiz",
        })
    if any(e.get("progressPercent", 0) < 100 for e in enrollments):
        study_suggestions.append({
            "title": "Complete In-Progress Lessons",
            "description": "Finishing remaining lessons in your enrolled courses boosts both retention and predicted exam readiness.",
            "actionType": "course",
        })
    if not study_suggestions:
        study_suggestions.append({
            "title": "Challenge Yourself with Hard Quizzes",
            "description": "Your scores are strong! Try generating a Hard-difficulty quiz from a new PDF to stretch your mastery.",
            "actionType": "quiz",
        })

    avg_overall = (
        round(sum(a.get("percentage", 0) for a in quiz_attempts) / len(quiz_attempts), 1)
        if quiz_attempts
        else 0
    )
    summary = (
        f"Analyzed {len(quiz_attempts)} quiz attempt(s) (avg {avg_overall}%) and {len(enrollments)} active enrollment(s). "
        + (f"Identified {len(weak_topics)} area(s) for targeted review." if weak_topics else "No critical weak topics detected yet.")
    )

    return {
        "weak_topics": weak_topics,
        "recommended_courses": recommended_courses[:4],
        "study_suggestions": study_suggestions,
        "improvement_summary": summary,
        "mode": "rule_based_analytics",
    }
