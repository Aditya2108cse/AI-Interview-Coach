import random

from app.services.listen import listen
from app.services.text_to_speech import speak
from app.services.answer_evaluator import evaluate_answer

def run_mock_interview():

    questions = [
        "Tell me about yourself",
        "Explain your E-Commerce project",
        "What is JWT Authentication?",
        "What is React?",
        "What is MySQL?"
    ]

    results = []
    total_score = 0

    for question in questions:

        speak(question)

        answer = listen(60)

        evaluation = evaluate_answer(
            question,
            answer
        )

        score = evaluation["score"]

        total_score += score

        results.append({
            "question": question,
            "answer": answer,
            "score": score,
            "feedback": evaluation["feedback"]
        })

    average_score = total_score / len(questions)

    return {
        "results": results,
        "average_score": average_score
    }