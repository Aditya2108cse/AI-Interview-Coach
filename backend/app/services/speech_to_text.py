import speech_recognition as sr
import threading
import time

def countdown(seconds):

    for i in range(seconds, 0, -1):
        print(f"\r⏳ Time Left: {i:02d}s ", end="")
        time.sleep(1)

    print("\n⏰ Time is up!")

def listen(time_limit=30):

    recognizer = sr.Recognizer()

    with sr.Microphone() as source:

        print(f"\n🎤 Recording started... ({time_limit}s max)")

        timer_thread = threading.Thread(
            target=countdown,
            args=(time_limit,)
        )

        timer_thread.daemon = True
        timer_thread.start()

        audio = recognizer.listen(
            source,
            timeout=5,
            phrase_time_limit=time_limit
        )

    try:

        text = recognizer.recognize_google(audio)

        print("\n\n✅ Candidate:", text)

        return text

    except Exception:

        return "No answer detected"