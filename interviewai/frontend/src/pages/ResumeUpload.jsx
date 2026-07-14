import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import Loader from "../components/Loader";

export default function ResumeUpload() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return setError("Please choose a PDF or DOCX file");

    const formData = new FormData();
    formData.append("resume", file);

    setUploading(true);
    setError("");
    try {
      await api.post("/resume/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed. Try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-6">
      <div className="glass rounded-2xl p-10 max-w-lg w-full text-center">
        <h1 className="text-2xl font-bold mb-2">Upload your resume</h1>
        <p className="text-slate-400 text-sm mb-8">
          AI will analyze your resume and generate a personalized profile and interview
          questions based on it.
        </p>

        {uploading ? (
          <Loader label="Analyzing your resume with AI..." />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <label className="block border-2 border-dashed border-white/20 rounded-xl p-10 cursor-pointer hover:border-indigo-500 transition">
              <input
                type="file"
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) => setFile(e.target.files[0])}
              />
              <p className="text-slate-300">
                {file ? file.name : "Click to choose a PDF or DOCX file"}
              </p>
            </label>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 transition font-medium"
            >
              Analyze resume
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
