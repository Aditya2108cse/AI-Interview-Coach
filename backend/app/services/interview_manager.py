class InterviewSession:

    def __init__(self, questions):
        self.questions = questions
        self.current = 0
        self.results = []

    def current_question(self):
        if self.current >= len(self.questions):
            return None
        return self.questions[self.current]

    def next_question(self):
        self.current += 1

    def add_result(self, question, answer, evaluation):

        self.results.append({
            "question": question,
            "answer": answer,
            "evaluation": evaluation
        })

    def completed(self):
        return self.current >= len(self.questions)

    def average_score(self):

        if len(self.results) == 0:
            return 0

        total = sum(
            r["evaluation"]["score"]
            for r in self.results
        )

        return round(total / len(self.results), 2)