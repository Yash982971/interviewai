import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-indigo-950/30">
      <section className="max-w-5xl mx-auto px-6 pt-28 pb-20 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-5xl md:text-6xl font-bold tracking-tight"
        >
          Practice interviews based on{" "}
          <span className="gradient-text">YOUR resume.</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-6 text-lg text-slate-400 max-w-2xl mx-auto"
        >
          Upload your resume. Our AI extracts your real skills and projects, then
          interviews you like a real hiring manager would — with unlimited,
          resume-grounded follow-up questions.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-10 flex items-center justify-center gap-4"
        >
          <Link
            to="/signup"
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 transition font-medium"
          >
            Start free
          </Link>
          <Link
            to="/login"
            className="px-6 py-3 rounded-xl glass hover:bg-white/10 transition font-medium"
          >
            Log in
          </Link>
        </motion.div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24 grid md:grid-cols-3 gap-6">
        {[
          {
            title: "Resume-grounded questions",
            desc: "Every question comes from your actual skills, projects, and experience — not a generic question bank.",
          },
          {
            title: "Real follow-ups",
            desc: "Mention Redux? Expect 'why not Context API?' AI probes deeper, just like a real interviewer.",
          },
          {
            title: "Actionable feedback",
            desc: "Get scored on accuracy, confidence, and communication, with an ideal answer for every question.",
          },
        ].map((f) => (
          <div key={f.title} className="glass rounded-2xl p-6">
            <h3 className="font-semibold text-lg">{f.title}</h3>
            <p className="text-slate-400 text-sm mt-2">{f.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
