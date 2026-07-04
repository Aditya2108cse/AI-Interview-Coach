import { useState } from "react";

function VoiceRecorder({ onResult }) {
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState("");

  const startRecording = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech Recognition is not supported.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = true;

    setRecording(true);
    setTranscript("");

    recognition.start();

    recognition.onresult = (event) => {
      const text = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join("");

      setTranscript(text);

      if (event.results[event.results.length - 1].isFinal) {
        onResult(text);
      }
    };

    recognition.onerror = () => {
      setRecording(false);
    };

    recognition.onend = () => {
      setRecording(false);
    };

    setTimeout(() => {
      recognition.stop();
    }, 30000);
  };

  return (
    <div style={{ marginTop: 20 }}>
      <button onClick={startRecording} disabled={recording}>
        {recording ? "🎤 Listening..." : "🎤 Start Speaking"}
      </button>

      <p>{transcript}</p>
    </div>
  );
}

export default VoiceRecorder;