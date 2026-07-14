const mongoose = require("mongoose");

const answerSchema = new mongoose.Schema(
  {
    question: { type: mongoose.Schema.Types.ObjectId, ref: "Question", required: true },
    text: { type: String, required: true },
    evaluation: {
      score: { type: Number, default: 0 },
      technicalAccuracy: { type: Number, default: 0 },
      confidence: { type: Number, default: 0 },
      communication: { type: Number, default: 0 },
      grammar: { type: Number, default: 0 },
      fluency: { type: Number, default: 0 },
      completeness: { type: Number, default: 0 },
      suggestions: [String],
      idealAnswer: String,
      betterApproach: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Answer", answerSchema);
