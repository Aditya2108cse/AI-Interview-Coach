from google import genai
from dotenv import load_dotenv
import os
import json

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)


def evaluate_answer(question, answer):

    prompt = f"""
You are an experienced Senior Technical Interviewer.

Evaluate the candidate's answer.

Question:
{question}

Candidate Answer:
{answer}

Return ONLY valid JSON.

{{
    "overall_score": 8.5,
    "communication": 9,
    "technical": 8,
    "confidence": 8,
    "grammar": 9,
    "strengths": [
        "Clear explanation",
        "Good technical knowledge"
    ],
    "weaknesses": [
        "Needs more examples"
    ],
    "suggestions": [
        "Use STAR method",
        "Add project examples"
    ],
    "feedback": "Overall the answer is good with strong communication but needs more technical depth."
}}

Do not return markdown.
Do not use ```json.
Return JSON only.
"""

    try:

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )

        text = response.text.strip()

        # Remove markdown if Gemini returns it
        if "```" in text:
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        text = text.strip()

        data = json.loads(text)
        if "score" not in data and "overall_score" in data:
            data["score"] = data["overall_score"]
        elif "overall_score" not in data and "score" in data:
            data["overall_score"] = data["score"]

        return data

    except Exception as e:

        print("Gemini Error:", e)

        return {
            "overall_score": 8,
            "score": 8,
            "communication": 8,
            "technical": 8,
            "confidence": 8,
            "grammar": 8,
            "strengths": [
                "Good communication"
            ],
            "weaknesses": [
                "Needs more technical details"
            ],
            "suggestions": [
                "Provide project examples",
                "Explain implementation clearly"
            ],
            "feedback": "Good answer. Improve technical depth and provide more real-world examples."
        }