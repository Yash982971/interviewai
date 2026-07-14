import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Card from "../components/Card";
import Loader from "../components/Loader";
import ScoreChart from "../components/ScoreChart";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/dashboard")
      .then((res) => setStats(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading your dashboard..." />;

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-10">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold">Your Dashboard</h1>
          <Link
            to="/interview"
            className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 transition font-medium"
          >
            Start Interview
          </Link>
        </div>

        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card title="Resume Score" value={`${stats.resumeScore}/100`} />
          <Card title="ATS Score" value={`${stats.atsScore}/100`} />
          <Card title="Interviews Completed" value={stats.completedInterviews} />
          <Card title="Average Score" value={`${stats.averageScore}/10`} />
        </div>

        <div className="glass rounded-2xl p-6 mb-8">
          <h2 className="font-semibold mb-4">Progress Over Time</h2>
          <ScoreChart progressOverTime={stats.progressOverTime} />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="glass rounded-2xl p-6">
            <h2 className="font-semibold mb-3">Strong Areas</h2>
            <div className="flex flex-wrap gap-2">
              {stats.strongAreas.map((s) => (
                <span key={s} className="text-xs px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                  {s}
                </span>
              ))}
            </div>
          </div>
          <div className="glass rounded-2xl p-6">
            <h2 className="font-semibold mb-3">Weak Areas</h2>
            <div className="flex flex-wrap gap-2">
              {stats.weakAreas.map((s) => (
                <span key={s} className="text-xs px-3 py-1 rounded-full bg-rose-500/10 text-rose-300 border border-rose-500/20">
                  {s}
                </span>
              ))}
            </div>
          </div>
          <div className="glass rounded-2xl p-6">
            <h2 className="font-semibold mb-3">Suggested Improvements</h2>
            <ul className="text-sm text-slate-400 space-y-2 list-disc list-inside">
              {stats.suggestedImprovements.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
          <div className="glass rounded-2xl p-6">
            <h2 className="font-semibold mb-3">Learning Roadmap</h2>
            <ul className="text-sm text-slate-400 space-y-2 list-disc list-inside">
              {stats.learningRoadmap.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
