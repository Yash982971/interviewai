const mongoose = require("mongoose");

const interviewSessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    resume: { type: mongoose.Schema.Types.ObjectId, ref: "Resume", required: true },
    type: {
      type: String,
      enum: [
        "technical",
        "hr",
        "behavioral",
        "system_design",
        "coding",
        "managerial",
        "mock",
        "custom",
      ],
      default: "technical",
    },
    status: { type: String, enum: ["in_progress", "completed"], default: "in_progress" },
    questions: [{ type: mongoose.Schema.Types.ObjectId, ref: "Question" }],
    overallScore: { type: Number, default: 0 },
    summary: {
      strengths: [String],
      weaknesses: [String],
      suggestions: [String],
    },
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("InterviewSession", interviewSessionSchema);
