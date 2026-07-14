const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    session: { type: mongoose.Schema.Types.ObjectId, ref: "InterviewSession", required: true },
    text: { type: String, required: true },
    sourceTopic: { type: String },
    isFollowUp: { type: Boolean, default: false },
    parentQuestion: { type: mongoose.Schema.Types.ObjectId, ref: "Question", default: null },
    answer: { type: mongoose.Schema.Types.ObjectId, ref: "Answer", default: null },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Question", questionSchema);
