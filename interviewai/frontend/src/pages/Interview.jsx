import React, { useState } from "react";
import api from "../api/axios";
import Loader from "../components/Loader";

const INTERVIEW_TYPES = [
  { value: "technical", label: "Technical" },
  { value: "hr", label: "HR" },
  { value: "behavioral", label: "Behavioral" },
  { value: "system_design", label: "System Design" },
  { value: "managerial", label: "Managerial" },
  { value: "mock", label: "Mock" },
];

export default function Interview() {
  const [session, setSession] = useState(null);
  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState("");
  const [lastEvaluation, setLastEvaluation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [ended, setEnded] = useState(false);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  const startInterview = async (type) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.post("/interview/start", { type });
      setSession(data.session);
      setQuestion(data.question);
      setLastEvaluation(null);
      setEnded(false);
      setSummary(null);
    } catch (err) {
      setError(err.response?.data?.message || "Could not start interview");
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async () => {
    if (!answer.trim()) return;
    setLoading(true);
    setError("");
    try {
      const { data } = await api.post("/interview/answer", {
        sessionId: session._id,
        questionId: question._id,
        answerText: answer,
      });
      setLastEvaluation(data.answer.evaluation);
      setQuestion(data.nextQuestion);
      setAnswer("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit answer");
    } finally {
      setLoading(false);
    }
  };

  const endInterview = async () => {
    setLoading(true);
    try {
      const { data } = await api.post(`/interview/${session._id}/end`);
      setSummary(data.summary);
      setEnded(true);
    } finally {
      setLoading(false);
    }
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-6">
        <div className="glass rounded-2xl p-10 max-w-lg w-full text-center">
          <h1 className="text-2xl font-bold mb-6">Choose an interview type</h1>
          {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
          <div className="grid grid-cols-2 gap-3">
            {INTERVIEW_TYPES.map((t) => (
              <button
                key={t.value}
                onClick={() => startInterview(t.value)}
                disabled={loading}
                className="py-3 rounded-lg bg-white/5 hover:bg-indigo-600/30 border border-white/10 transition disabled:opacity-50"
              >
                {t.label}
              </button>
            ))}
          </div>
          {loading && <Loader label="Generating your first question..." />}
        </div>
      </div>
    );
  }

  if (ended && summary) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-6">
        <div className="glass rounded-2xl p-10 max-w-xl w-full">
          <h1 className="text-2xl font-bold mb-6">Interview Summary</h1>
          <div className="space-y-4">
            <div>
              <h3 className="text-sm text-slate-400">Strengths</h3>
              <ul className="list-disc list-inside text-sm mt-1">
                {summary.strengths.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
            <div>
              <h3 className="text-sm text-slate-400">Weaknesses</h3>
              <ul className="list-disc list-inside text-sm mt-1">
                {summary.weaknesses.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
            <div>
              <h3 className="text-sm text-slate-400">Suggestions</h3>
              <ul className="list-disc list-inside text-sm mt-1">
                {summary.suggestions.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="glass rounded-2xl p-6">
          <p className="text-slate-400 text-sm mb-2">Question</p>
          <p className="text-lg font-medium">{question?.text}</p>
        </div>

        {lastEvaluation && (
          <div className="glass rounded-2xl p-6">
            <p className="text-slate-400 text-sm mb-3">Feedback on your last answer</p>
            <div className="grid grid-cols-3 gap-3 text-sm mb-4">
              <div>Score: {lastEvaluation.score}/10</div>
              <div>Accuracy: {lastEvaluation.technicalAccuracy}/10</div>
              <div>Communication: {lastEvaluation.communication}/10</div>
            </div>
            <p className="text-sm text-slate-300 mb-2">
              <span className="text-slate-500">Ideal answer: </span>
              {lastEvaluation.idealAnswer}
            </p>
          </div>
        )}

        <div className="glass rounded-2xl p-6">
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Type your answer here..."
            rows={6}
            className="w-full bg-slate-900 border border-white/10 rounded-lg p-4 outline-none focus:border-indigo-500"
          />
          {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
          <div className="flex justify-between mt-4">
            <button
              onClick={endInterview}
              disabled={loading}
              className="px-5 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition"
            >
              End Interview
            </button>
            <button
              onClick={submitAnswer}
              disabled={loading || !answer.trim()}
              className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 transition font-medium disabled:opacity-50"
            >
              {loading ? "Evaluating..." : "Submit Answer"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
