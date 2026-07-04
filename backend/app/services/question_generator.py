from google import genai
from dotenv import load_dotenv
import os
import json

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)


def generate_questions(resume_text):

    prompt = f"""
Based on the following resume, generate 10 interview questions.

For each question also provide a suitable time limit.

Return ONLY valid JSON in this format:

[
    {{
        "question": "...",
        "time_limit": 60
    }}
]

Resume:

{resume_text}
"""

    try:

        response = client.models.generate_content(
            model="gemini-2.0-flash",
            contents=prompt
        )

        text = response.text.strip()

        # Remove markdown if Gemini returns ```json
        text = text.replace("```json", "").replace("```", "").strip()

        return json.loads(text)

    except Exception as e:

        print("Gemini Error:", e)

        # Fallback Questions
        return [
            {
                "question": "Tell me about yourself.",
                "time_limit": 60
            },
            {
                "question": "Explain your E-Commerce project.",
                "time_limit": 90
            },
            {
                "question": "What is JWT Authentication?",
                "time_limit": 45
            },
            {
                "question": "What is React?",
                "time_limit": 45
            },
            {
                "question": "What is MySQL?",
                "time_limit": 45
            },
            {
                "question": "Explain OOP concepts.",
                "time_limit": 60
            },
            {
                "question": "Describe a challenge you faced in a project.",
                "time_limit": 60
            },
            {
                "question": "What are your strengths?",
                "time_limit": 30
            },
            {
                "question": "Why should we hire you?",
                "time_limit": 30
            },
            {
                "question": "Where do you see yourself in 5 years?",
                "time_limit": 45
            }
        ]