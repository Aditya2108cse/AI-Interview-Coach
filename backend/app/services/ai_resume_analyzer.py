from google import genai
from dotenv import load_dotenv
import os

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

def analyze_resume(resume_text):

    prompt = f"""
    Analyze this resume.

    Return:
    1. Resume Score
    2. Technical Skills
    3. Strengths
    4. Weaknesses
    5. Missing Skills
    6. Improvement Suggestions

    Resume:
    {resume_text}
    """

    try:

        response = client.models.generate_content(
            model="gemini-2.0-flash",
            contents=prompt
        )

        return response.text

    except Exception as e:

        return f"Gemini Error: {str(e)}"