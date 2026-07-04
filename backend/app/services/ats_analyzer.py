from google import genai
from dotenv import load_dotenv
import os
import json

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)


def analyze_ats(resume_text):

    prompt = f"""
You are an ATS Resume Analyzer.

Analyze the following resume.

Return ONLY valid JSON.

{{
    "ats_score": 90,
    "skills": ["Python", "React", "MySQL"],
    "missing_skills": ["Docker", "AWS", "Redis"],
    "strengths": [
        "Good Projects",
        "Strong Technical Skills"
    ],
    "weaknesses": [
        "No Certifications",
        "Missing Cloud Experience"
    ],
    "suggestions": [
        "Learn Docker",
        "Add AWS",
        "Add Certifications"
    ]
}}

Resume:

{resume_text}
"""

    try:

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )

        text = response.text.strip()

        # Remove markdown if Gemini returns ```json ... ```
        text = text.replace("```json", "")
        text = text.replace("```", "").strip()

        return json.loads(text)

    except Exception as e:

        print("Gemini Error:", e)

        # Fallback response
        return {
            "ats_score": 75,
            "skills": [
                "Python",
                "React",
                "MySQL"
            ],
            "missing_skills": [
                "Docker",
                "AWS"
            ],
            "strengths": [
                "Good Projects",
                "Clean Resume"
            ],
            "weaknesses": [
                "No Cloud Experience"
            ],
            "suggestions": [
                "Learn Docker",
                "Improve Resume Keywords",
                "Add Certifications"
            ]
        }