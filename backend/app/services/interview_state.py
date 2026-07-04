current_questions = []
current_index = 0
results = []


def reset():
    global current_questions, current_index, results
    current_questions = []
    current_index = 0
    results = []


def next_question():
    global current_index

    if current_index >= len(current_questions):
        return None

    q = current_questions[current_index]
    current_index += 1
    return q