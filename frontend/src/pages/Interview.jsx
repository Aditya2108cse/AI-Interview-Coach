import { useEffect, useState } from "react";

import Layout from "../components/Layout";
import api from "../services/api";

import {
  FaRobot,
  FaMicrophone,
  FaPlay,
  FaStop,
} from "react-icons/fa";

export default function Interview() {

  // ===========================
  // States
  // ===========================

  const [question, setQuestion] = useState("");

  const [transcript, setTranscript] = useState("");

  const [loading, setLoading] = useState(true);

  const [listening, setListening] = useState(false);

  const [questionNo, setQuestionNo] = useState(1);

  const [totalQuestions] = useState(10);

  const [timeLeft, setTimeLeft] = useState(60);

  // Speech Recognition

  const [recognition, setRecognition] = useState(null);

  const [isSupported, setIsSupported] = useState(true);

  // Interview Finished

  const [finished, setFinished] = useState(false);
    // ===========================
  // Load Question
  // ===========================

  const loadQuestion = async () => {

    try {

      setLoading(true);

      const response = await api.get("/interview/question");

      setQuestion(
        response.data.question ||
        "Tell me about yourself."
      );

    } catch (err) {

      console.error(err);

      setQuestion("Tell me about yourself.");

    } finally {

      setLoading(false);

    }

  };

  // ===========================
  // Speech Recognition Setup
  // ===========================

  useEffect(() => {

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {

      setIsSupported(false);

      return;

    }

    const recognitionInstance = new SpeechRecognition();

    recognitionInstance.continuous = true;

    recognitionInstance.interimResults = true;

    recognitionInstance.lang = "en-US";

    recognitionInstance.onresult = (event) => {

      let text = "";

      for (
        let i = event.resultIndex;
        i < event.results.length;
        i++
      ) {

        text += event.results[i][0].transcript;

      }

      setTranscript(text);

    };

    recognitionInstance.onerror = (event) => {

      console.error("Speech Error:", event);

      setListening(false);

    };

    recognitionInstance.onend = () => {

      setListening(false);

    };

    setRecognition(recognitionInstance);

    loadQuestion();

  }, []);

  // ===========================
  // Countdown Timer
  // ===========================

  useEffect(() => {

    if (!listening) return;

    if (timeLeft <= 0) {

      recognition?.stop();

      setListening(false);

      return;

    }

    const timer = setInterval(() => {

      setTimeLeft((prev) => prev - 1);

    }, 1000);

    return () => clearInterval(timer);

  }, [listening, timeLeft, recognition]);

  // ===========================
  // Start Recording
  // ===========================

  const startRecording = () => {

    if (!recognition) return;

    setTranscript("");

    setTimeLeft(60);

    setListening(true);

    recognition.start();

  };

  // ===========================
  // Stop Recording
  // ===========================

  const stopRecording = () => {

    if (!recognition) return;

    recognition.stop();

    setListening(false);

  };

  // ===========================
  // Next Question
  // ===========================

  const nextQuestion = async () => {

    stopRecording();

    if (questionNo >= totalQuestions) {

      setFinished(true);

      return;

    }

    setQuestionNo((prev) => prev + 1);

    setTranscript("");

    setTimeLeft(60);

    await loadQuestion();

  };
    // ===========================
  // Browser Support Check
  // ===========================

  if (!isSupported) {

    return (

      <Layout>

        <div className="flex justify-center items-center h-screen">

          <div className="bg-red-600 rounded-3xl p-10 text-center shadow-xl">

            <h1 className="text-4xl font-bold">

              Browser Not Supported

            </h1>

            <p className="mt-5 text-lg">

              Speech Recognition works best in
              Google Chrome or Microsoft Edge.

            </p>

          </div>

        </div>

      </Layout>

    );

  }

  // ===========================
  // UI
  // ===========================

  return (

    <Layout>

      {/* Hero */}

      <section className="bg-gradient-to-r from-indigo-700 via-purple-700 to-blue-700 rounded-3xl p-10 shadow-2xl">

        <div className="flex justify-between items-center">

          <div>

            <h1 className="text-5xl font-bold">

              AI Voice Interview

            </h1>

            <p className="mt-5 text-blue-100 text-lg">

              Practice realistic AI interviews with live
              speech recognition and instant evaluation.

            </p>

          </div>

          <FaRobot
            size={170}
            className="hidden lg:block text-white opacity-20"
          />

        </div>

      </section>

      {/* AI Interviewer */}

      <section className="mt-10">

        <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-10">

          <div className="flex items-center gap-5">

            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">

              <FaRobot size={30} />

            </div>

            <div>

              <h2 className="text-3xl font-bold">

                AI Interviewer

              </h2>

              <p className="text-gray-400">

                Question {questionNo} of {totalQuestions}

              </p>

            </div>

          </div>

          <div className="mt-10 bg-slate-800 rounded-2xl p-8">

            <h3 className="text-xl font-semibold text-blue-400">

              Current Question

            </h3>

            <p className="mt-6 text-xl leading-9">

              {

                loading

                  ? "Loading Question..."

                  : question

              }

            </p>

          </div>

        </div>

      </section>
            {/* ================= Voice Interview ================= */}

      <section className="grid lg:grid-cols-2 gap-8 mt-10">

        {/* Voice Recorder */}

        <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-8">

          <h2 className="text-2xl font-bold text-center">

            Voice Recorder

          </h2>

          <div className="flex justify-center mt-10">

            <div
              className={`w-44 h-44 rounded-full flex items-center justify-center transition-all duration-500 ${
                listening
                  ? "bg-red-500 animate-pulse shadow-[0_0_50px_rgba(239,68,68,0.8)]"
                  : "bg-blue-600"
              }`}
            >

              <FaMicrophone
                size={70}
                className="text-white"
              />

            </div>

          </div>

          <h2 className="text-center text-3xl font-bold mt-8">

            {listening
              ? "Listening..."
              : "Ready to Record"}

          </h2>

          <p className="text-center text-gray-400 mt-3">

            {listening
              ? "Speak naturally. AI is converting your speech into text."
              : "Press Start Recording below."}

          </p>

          {/* Voice Waves */}

          {listening && (

            <div className="flex justify-center items-end gap-2 mt-10">

              {[18,35,24,45,28,38,22,50,30].map((height,index)=>(

                <div
                  key={index}
                  className="w-2 bg-blue-500 rounded-full animate-pulse"
                  style={{
                    height:`${height}px`,
                    animationDelay:`${index*0.12}s`
                  }}
                />

              ))}

            </div>

          )}

        </div>

        {/* Timer */}

        <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-8">

          <h2 className="text-2xl font-bold text-center">

            Answer Timer

          </h2>

          <div className="flex justify-center mt-10">

            <div className="relative w-56 h-56">

              <div className="absolute inset-0 rounded-full border-[16px] border-slate-700"></div>

              <div
                className="absolute inset-0 rounded-full border-[16px] border-green-500"
                style={{
                  clipPath:"inset(0 35% 0 0)"
                }}
              ></div>

              <div className="absolute inset-0 flex flex-col justify-center items-center">

                <h1 className="text-6xl font-bold text-green-400">

                  {timeLeft}

                </h1>

                <p className="text-gray-400">

                  Seconds

                </p>

              </div>

            </div>

          </div>

          <div className="mt-10">

            <div className="flex justify-between mb-2">

              <span>Time Used</span>

              <span>

                {Math.round(((60-timeLeft)/60)*100)}%

              </span>

            </div>

            <div className="bg-slate-700 rounded-full h-3">

              <div
                className="bg-green-500 h-3 rounded-full transition-all duration-500"
                style={{
                  width:`${((60-timeLeft)/60)*100}%`
                }}
              />

            </div>

          </div>

        </div>

      </section>

      {/* ================= Transcript ================= */}

      <section className="mt-10">

        <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-8">

          <div className="flex items-center gap-4 mb-6">

            <div className="w-14 h-14 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">

              📝

            </div>

            <div>

              <h2 className="text-2xl font-bold">

                Live Transcript

              </h2>

              <p className="text-gray-400">

                Your speech appears here in real time.

              </p>

            </div>

          </div>

          <div className="bg-slate-800 rounded-2xl p-8 min-h-[220px]">

            {transcript ? (

              <p className="leading-8 text-lg">

                {transcript}

              </p>

            ) : (

              <div className="flex flex-col justify-center items-center h-40">

                <FaMicrophone
                  size={45}
                  className="text-blue-500 mb-5"
                />

                <p className="text-gray-400">

                  Waiting for your response...

                </p>

              </div>

            )}

          </div>

        </div>

      </section>
            {/* ================= Interview Controls ================= */}

      <section className="mt-10">

        <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-8">

          <h2 className="text-2xl font-bold mb-8">

            🎮 Interview Controls

          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">

            {/* Start Recording */}

            <button
              onClick={startRecording}
              disabled={listening}
              className={`rounded-2xl p-6 transition-all duration-300 ${
                listening
                  ? "bg-slate-700 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700 hover:scale-105"
              }`}
            >

              <div className="flex flex-col items-center">

                <FaPlay size={32} />

                <span className="mt-4 font-semibold">

                  Start Recording

                </span>

              </div>

            </button>

            {/* Stop Recording */}

            <button
              onClick={stopRecording}
              disabled={!listening}
              className={`rounded-2xl p-6 transition-all duration-300 ${
                !listening
                  ? "bg-slate-700 cursor-not-allowed"
                  : "bg-red-600 hover:bg-red-700 hover:scale-105"
              }`}
            >

              <div className="flex flex-col items-center">

                <FaStop size={32} />

                <span className="mt-4 font-semibold">

                  Stop Recording

                </span>

              </div>

            </button>

            {/* Next Question */}

            <button
              onClick={nextQuestion}
              className="bg-blue-600 hover:bg-blue-700 hover:scale-105 rounded-2xl p-6 transition-all duration-300"
            >

              <div className="flex flex-col items-center">

                <span className="text-4xl">

                  ➜

                </span>

                <span className="mt-4 font-semibold">

                  Next Question

                </span>

              </div>

            </button>

            {/* Finish */}

            <button
              onClick={() => {

                stopRecording();

                setFinished(true);

              }}
              className="bg-purple-600 hover:bg-purple-700 hover:scale-105 rounded-2xl p-6 transition-all duration-300"
            >

              <div className="flex flex-col items-center">

                <span className="text-4xl">

                  🏁

                </span>

                <span className="mt-4 font-semibold">

                  Finish

                </span>

              </div>

            </button>

          </div>

        </div>

      </section>

      {/* ================= Interview Progress ================= */}

      <section className="mt-10">

        <div className="bg-[#111C2D] rounded-3xl border border-slate-700 shadow-xl p-8">

          <h2 className="text-2xl font-bold mb-8">

            📊 Interview Progress

          </h2>

          <div className="flex justify-between mb-4">

            <span>

              Question {questionNo}

            </span>

            <span>

              {Math.round((questionNo / totalQuestions) * 100)}%

            </span>

          </div>

          <div className="bg-slate-700 rounded-full h-4">

            <div
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-4 rounded-full transition-all duration-700"
              style={{
                width: `${(questionNo / totalQuestions) * 100}%`,
              }}
            />

          </div>

          <div className="grid md:grid-cols-4 gap-5 mt-10">

            <div className="bg-slate-800 rounded-2xl p-5 text-center">

              <h3 className="text-gray-400">

                Completed

              </h3>

              <h1 className="text-4xl text-green-400 mt-3 font-bold">

                {questionNo - 1}

              </h1>

            </div>

            <div className="bg-slate-800 rounded-2xl p-5 text-center">

              <h3 className="text-gray-400">

                Remaining

              </h3>

              <h1 className="text-4xl text-yellow-400 mt-3 font-bold">

                {totalQuestions - questionNo}

              </h1>

            </div>

            <div className="bg-slate-800 rounded-2xl p-5 text-center">

              <h3 className="text-gray-400">

                Time Left

              </h3>

              <h1 className="text-4xl text-blue-400 mt-3 font-bold">

                {timeLeft}

              </h1>

            </div>

            <div className="bg-slate-800 rounded-2xl p-5 text-center">

              <h3 className="text-gray-400">

                Transcript

              </h3>

              <h1 className="text-4xl text-purple-400 mt-3 font-bold">

                {transcript
                  ? transcript.split(" ").length
                  : 0}

              </h1>

            </div>

          </div>

        </div>

      </section>
            {/* ================= Interview Completed ================= */}

      {finished && (

        <section className="mt-12">

          <div className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 rounded-3xl shadow-2xl p-10">

            <div className="text-center">

              <div className="text-7xl mb-5">

                🎉

              </div>

              <h1 className="text-5xl font-bold">

                Interview Completed

              </h1>

              <p className="mt-4 text-green-100 text-lg">

                Great Job! Your responses have been recorded successfully.

              </p>

            </div>

            {/* Summary */}

            <div className="grid md:grid-cols-4 gap-6 mt-12">

              <div className="bg-white/10 rounded-2xl p-6 text-center">

                <h3 className="text-green-100">

                  Questions

                </h3>

                <h1 className="text-5xl font-bold mt-4">

                  {totalQuestions}

                </h1>

              </div>

              <div className="bg-white/10 rounded-2xl p-6 text-center">

                <h3 className="text-green-100">

                  Transcript

                </h3>

                <h1 className="text-5xl font-bold mt-4">

                  {transcript
                    ? transcript.split(" ").length
                    : 0}

                </h1>

              </div>

              <div className="bg-white/10 rounded-2xl p-6 text-center">

                <h3 className="text-green-100">

                  Duration

                </h3>

                <h1 className="text-5xl font-bold mt-4">

                  {60 - timeLeft}s

                </h1>

              </div>

              <div className="bg-white/10 rounded-2xl p-6 text-center">

                <h3 className="text-green-100">

                  Status

                </h3>

                <h1 className="text-3xl font-bold mt-6">

                  Success ✅

                </h1>

              </div>

            </div>

            {/* Buttons */}

            <div className="flex flex-wrap justify-center gap-6 mt-12">

              <button
                onClick={() => window.location.href = "/report"}
                className="bg-white text-green-700 px-8 py-4 rounded-2xl font-bold hover:scale-105 transition-all"
              >

                📊 View Report

              </button>

              <button
                onClick={() => {

                  setFinished(false);

                  setQuestionNo(1);

                  setTranscript("");

                  setTimeLeft(60);

                  setListening(false);

                  loadQuestion();

                }}
                className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all"
              >

                🔄 Start Again

              </button>

            </div>

          </div>

        </section>

      )}

    </Layout>

  );

}