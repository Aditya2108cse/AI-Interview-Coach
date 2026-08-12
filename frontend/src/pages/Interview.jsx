import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import api from "../services/api";
import {
  FaRobot,
  FaMicrophone,
  FaPlay,
  FaStop,
  FaVolumeUp,
  FaVolumeMute,
  FaPaperPlane,
  FaSpinner,
  FaCheckCircle,
  FaArrowRight,
  FaChartBar,
  FaKeyboard
} from "react-icons/fa";

export default function Interview() {
  const navigate = useNavigate();

  // States
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [question, setQuestion] = useState("");
  const [timeLimit, setTimeLimit] = useState(60);
  const [transcript, setTranscript] = useState("");
  const [manualText, setManualText] = useState("");
  const [loading, setLoading] = useState(true);
  const [listening, setListening] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Speech Recognition
  const [recognition, setRecognition] = useState(null);
  const [isSupported, setIsSupported] = useState(true);

  // Evaluation & Modal States
  const [evaluating, setEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState(null);
  const [completedAnswers, setCompletedAnswers] = useState([]);
  const [finished, setFinished] = useState(false);

  // Voice synthesis ref
  const synthRef = useRef(window.speechSynthesis);

  // Fetch Questions
  useEffect(() => {
    fetchInterviewQuestions();
    setupSpeechRecognition();

    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  const fetchInterviewQuestions = async () => {
    try {
      setLoading(true);
      const res = await api.get("/interview/questions");
      if (res.data && res.data.length > 0) {
        setQuestions(res.data);
        setQuestion(res.data[0].question || res.data[0]);
        const limit = res.data[0].time_limit || 60;
        setTimeLimit(limit);
        setTimeLeft(limit);
        if (!isMuted) {
          speakQuestion(res.data[0].question || res.data[0]);
        }
      } else {
        setQuestion("Tell me about yourself and your technical background.");
      }
    } catch (err) {
      console.error(err);
      setQuestion("Tell me about yourself and your technical background.");
    } finally {
      setLoading(false);
    }
  };

  const speakQuestion = (text) => {
    if (!synthRef.current || isMuted) return;
    synthRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    synthRef.current.speak(utterance);
  };

  const setupSpeechRecognition = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";

    rec.onresult = (event) => {
      let text = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        text += event.results[i][0].transcript;
      }
      setTranscript(text);
      setManualText(text);
    };

    rec.onerror = (e) => {
      console.error("Speech Recognition Error:", e);
      setListening(false);
    };

    rec.onend = () => {
      setListening(false);
    };

    setRecognition(rec);
  };

  // Timer countdown
  useEffect(() => {
    if (!listening) return;

    if (timeLeft <= 0) {
      stopRecording();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [listening, timeLeft]);

  const startRecording = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    if (!recognition) return;

    setTranscript("");
    setManualText("");
    setTimeLeft(timeLimit);
    setListening(true);
    recognition.start();
  };

  const stopRecording = () => {
    if (!recognition) return;
    recognition.stop();
    setListening(false);
  };

  const handleEvaluateAnswer = async () => {
    stopRecording();
    const answerToSubmit = manualText || transcript;

    if (!answerToSubmit.trim()) {
      alert("Please record or type your answer before submitting.");
      return;
    }

    try {
      setEvaluating(true);
      const res = await api.post("/interview/evaluate", {
        question: question,
        answer: answerToSubmit
      });

      setEvaluationResult(res.data);
      setCompletedAnswers((prev) => [
        ...prev,
        {
          question,
          answer: answerToSubmit,
          result: res.data
        }
      ]);
    } catch (err) {
      console.error("Evaluation Error:", err);
      alert("Failed to evaluate answer. Please try again.");
    } finally {
      setEvaluating(false);
    }
  };

  const handleNextQuestion = () => {
    setEvaluationResult(null);
    setTranscript("");
    setManualText("");

    if (currentIndex + 1 >= (questions.length || 5)) {
      setFinished(true);
      return;
    }

    const nextIdx = currentIndex + 1;
    setCurrentIndex(nextIdx);

    const nextQ = questions[nextIdx];
    const qText = typeof nextQ === "string" ? nextQ : nextQ?.question || "Describe a challenging project.";
    const limit = nextQ?.time_limit || 60;

    setQuestion(qText);
    setTimeLimit(limit);
    setTimeLeft(limit);

    if (!isMuted) {
      speakQuestion(qText);
    }
  };

  const toggleMute = () => {
    if (isSpeaking) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
    setIsMuted(!isMuted);
  };

  return (
    <Layout>
      {/* Hero Header */}
      <section className="bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 rounded-3xl p-8 lg:p-10 shadow-2xl text-white">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="bg-blue-500/30 text-blue-200 px-4 py-1.5 rounded-full text-sm font-semibold tracking-wide border border-blue-400/30">
                AI Voice & Interactive Assessment
              </span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight">
              AI Mock Interview Session
            </h1>
            <p className="mt-3 text-blue-100 text-base lg:text-lg max-w-2xl">
              Answer real-time technical & behavioral questions via live speech or text. Receive instant Gemini evaluation.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={toggleMute}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl border font-semibold transition ${
                isMuted
                  ? "bg-red-500/20 border-red-400 text-red-200 hover:bg-red-500/30"
                  : "bg-white/10 border-white/20 text-white hover:bg-white/20"
              }`}
            >
              {isMuted ? <FaVolumeMute size={20} /> : <FaVolumeUp size={20} />}
              <span>{isMuted ? "AI Voice Muted" : "AI Voice Active"}</span>
            </button>
            <FaRobot size={90} className="hidden lg:block opacity-30 text-white" />
          </div>
        </div>
      </section>

      {/* Main Question Display */}
      <section className="mt-8">
        <div className="bg-[#111C2D] rounded-3xl border border-slate-700/80 shadow-xl p-8 lg:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-700/70 pb-6 mb-8">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg">
                <FaRobot size={28} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">AI Technical Interviewer</h2>
                <p className="text-slate-400 text-sm">
                  Question {currentIndex + 1} of {questions.length || 5}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => speakQuestion(question)}
                className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-blue-400 px-4 py-2.5 rounded-xl border border-slate-700 text-sm font-medium transition"
              >
                <FaVolumeUp /> Replay Question
              </button>
            </div>
          </div>

          <div className="bg-slate-900/90 rounded-2xl p-6 lg:p-8 border border-slate-800">
            <span className="text-xs uppercase font-bold tracking-widest text-indigo-400">Current Question</span>
            <h3 className="mt-3 text-xl lg:text-2xl font-semibold text-white leading-relaxed">
              {loading ? "Generating customized question..." : question}
            </h3>
          </div>
        </div>
      </section>

      {/* Recording & Input Section */}
      <section className="grid lg:grid-cols-2 gap-8 mt-8">
        {/* Voice Recorder */}
        <div className="bg-[#111C2D] rounded-3xl border border-slate-700/80 shadow-xl p-8 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-3">
                <FaMicrophone className="text-blue-400" /> Voice Answer
              </h3>
              <span className={`text-xs px-3 py-1 rounded-full font-semibold ${
                listening ? "bg-red-500/20 text-red-400 border border-red-500/30" : "bg-slate-800 text-slate-400"
              }`}>
                {listening ? "RECORDING ACTIVE" : "IDLE"}
              </span>
            </div>

            <div className="flex justify-center my-6">
              <div
                onClick={listening ? stopRecording : startRecording}
                className={`w-36 h-36 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 shadow-2xl ${
                  listening
                    ? "bg-red-600 animate-pulse ring-8 ring-red-500/30"
                    : "bg-gradient-to-tr from-blue-600 to-indigo-600 hover:scale-105 hover:shadow-blue-500/20"
                }`}
              >
                <FaMicrophone size={52} className="text-white" />
              </div>
            </div>

            <p className="text-center text-slate-300 font-medium text-lg">
              {listening ? "Listening to your answer..." : "Click microphone to start recording"}
            </p>
          </div>

          <div className="mt-8 flex gap-4">
            {!listening ? (
              <button
                onClick={startRecording}
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-3.5 px-6 rounded-2xl font-semibold flex items-center justify-center gap-2 transition"
              >
                <FaPlay size={14} /> Start Voice Answer
              </button>
            ) : (
              <button
                onClick={stopRecording}
                className="flex-1 bg-red-600 hover:bg-red-500 text-white py-3.5 px-6 rounded-2xl font-semibold flex items-center justify-center gap-2 transition"
              >
                <FaStop size={14} /> Stop Recording
              </button>
            )}
          </div>
        </div>

        {/* Answer Timer & Text Fallback Input */}
        <div className="bg-[#111C2D] rounded-3xl border border-slate-700/80 shadow-xl p-8 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-white flex items-center gap-3">
                <FaKeyboard className="text-indigo-400" /> Answer Transcript / Text
              </h3>
              <div className="text-slate-400 font-mono text-sm">
                Time Remaining: <span className={`font-bold text-lg ${timeLeft <= 10 ? "text-red-400 animate-pulse" : "text-emerald-400"}`}>{timeLeft}s</span>
              </div>
            </div>

            <textarea
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              placeholder="Your speech transcript will automatically appear here, or you can type/edit your candidate response directly..."
              className="w-full h-44 bg-slate-900 border border-slate-700 rounded-2xl p-4 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
            />
          </div>

          <div className="mt-6 flex justify-end">
            <button
              onClick={handleEvaluateAnswer}
              disabled={evaluating || (!manualText.trim() && !transcript.trim())}
              className={`w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-lg transition ${
                evaluating || (!manualText.trim() && !transcript.trim()) ? "opacity-50 cursor-not-allowed" : "hover:scale-[1.02]"
              }`}
            >
              {evaluating ? (
                <>
                  <FaSpinner className="animate-spin" size={20} /> Evaluating Answer with Gemini AI...
                </>
              ) : (
                <>
                  <FaPaperPlane size={18} /> Submit Answer for AI Evaluation
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* AI Real-time Feedback Result Card Modal */}
      {evaluationResult && (
        <section className="mt-8 animate-fadeIn">
          <div className="bg-gradient-to-br from-slate-900 via-[#111C2D] to-indigo-950 rounded-3xl border-2 border-blue-500/50 shadow-2xl p-8 lg:p-10">
            <div className="flex items-center justify-between border-b border-slate-700 pb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center text-xl font-bold">
                  <FaCheckCircle />
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold text-white">Gemini AI Evaluation Analysis</h3>
                  <p className="text-slate-400 text-sm">Real-time candidate score breakdown</p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-slate-400 text-xs uppercase font-bold tracking-wider">Overall Rating</span>
                <div className="text-4xl font-extrabold text-emerald-400">
                  {evaluationResult.score || evaluationResult.overall_score || 8}/10
                </div>
              </div>
            </div>

            {/* Score Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700 text-center">
                <span className="text-slate-400 text-xs">Communication</span>
                <div className="text-2xl font-bold text-blue-400 mt-1">
                  {evaluationResult.communication || 8}/10
                </div>
              </div>
              <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700 text-center">
                <span className="text-slate-400 text-xs">Technical Depth</span>
                <div className="text-2xl font-bold text-purple-400 mt-1">
                  {evaluationResult.technical || 8}/10
                </div>
              </div>
              <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700 text-center">
                <span className="text-slate-400 text-xs">Confidence</span>
                <div className="text-2xl font-bold text-emerald-400 mt-1">
                  {evaluationResult.confidence || 8}/10
                </div>
              </div>
              <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700 text-center">
                <span className="text-slate-400 text-xs">Grammar & Structure</span>
                <div className="text-2xl font-bold text-yellow-400 mt-1">
                  {evaluationResult.grammar || 9}/10
                </div>
              </div>
            </div>

            {/* Feedback details */}
            <div className="mt-6 space-y-4">
              <div className="bg-slate-800/60 rounded-2xl p-5 border border-slate-700">
                <h4 className="text-blue-400 font-bold mb-2">Detailed Feedback</h4>
                <p className="text-slate-300 text-sm leading-relaxed">{evaluationResult.feedback}</p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {evaluationResult.strengths && evaluationResult.strengths.length > 0 && (
                  <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-2xl p-5">
                    <h5 className="text-emerald-400 font-bold text-sm mb-3">✓ Strengths</h5>
                    <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
                      {evaluationResult.strengths.map((str, idx) => (
                        <li key={idx}>{str}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {evaluationResult.suggestions && evaluationResult.suggestions.length > 0 && (
                  <div className="bg-indigo-950/30 border border-indigo-500/30 rounded-2xl p-5">
                    <h5 className="text-indigo-400 font-bold text-sm mb-3">💡 Improvement Suggestions</h5>
                    <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
                      {evaluationResult.suggestions.map((sug, idx) => (
                        <li key={idx}>{sug}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 flex justify-end gap-4">
              <button
                onClick={handleNextQuestion}
                className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3.5 rounded-2xl font-bold flex items-center gap-2 transition hover:scale-105 shadow-lg"
              >
                Next Question <FaArrowRight />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Completion Section */}
      {finished && (
        <section className="mt-8">
          <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-700 rounded-3xl p-10 shadow-2xl text-white text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-4xl font-extrabold">Interview Session Completed!</h2>
            <p className="mt-3 text-emerald-100 text-lg max-w-xl mx-auto">
              Your candidate responses have been recorded and evaluated by Gemini AI. View your complete performance dashboard and breakdown report.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <button
                onClick={() => navigate("/report")}
                className="bg-white text-emerald-700 px-8 py-4 rounded-2xl font-bold shadow-xl hover:scale-105 transition flex items-center gap-2"
              >
                <FaChartBar /> View Performance Report
              </button>
              <button
                onClick={() => {
                  setFinished(false);
                  setCurrentIndex(0);
                  setEvaluationResult(null);
                  fetchInterviewQuestions();
                }}
                className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-slate-800 transition"
              >
                Restart Interview
              </button>
            </div>
          </div>
        </section>
      )}
    </Layout>
  );
}