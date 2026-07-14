const InterviewSession = require("../models/InterviewSession");
const Question = require("../models/Question");
const Answer = require("../models/Answer");
const Resume = require("../models/Resume");
const asyncHandler = require("../utils/asyncHandler");
const {
  generateQuestion,
  evaluateAnswer,
  summarizeSession,
} = require("../services/openaiService");

// Start a new interview session and generate the first question
const startInterview = asyncHandler(async (req, res) => {
  const { type } = req.body;

  const resume = await Resume.findOne({ _id: req.user.activeResume, user: req.user._id });
  if (!resume) {
    res.status(400);
    throw new Error("No active resume found. Upload a resume first.");
  }

  const session = await InterviewSession.create({
    user: req.user._id,
    resume: resume._id,
    type: type || "technical",
  });

  const generated = await generateQuestion({
    resumeAnalysis: resume.analysis,
    interviewType: session.type,
    history: [],
  });

  const question = await Question.create({
    session: session._id,
    text: generated.question,
    sourceTopic: generated.sourceTopic,
    isFollowUp: false,
    order: 0,
  });

  session.questions.push(question._id);
  await session.save();

  res.status(201).json({ session, question });
});

// Submit an answer, get evaluation, and receive the next question
const submitAnswer = asyncHandler(async (req, res) => {
  const { sessionId, questionId, answerText } = req.body;

  const session = await InterviewSession.findOne({ _id: sessionId, user: req.user._id }).populate(
    "questions"
  );
  if (!session) {
    res.status(404);
    throw new Error("Interview session not found");
  }

  const resume = await Resume.findById(session.resume);
  const question = await Question.findById(questionId);
  if (!question) {
    res.status(404);
    throw new Error("Question not found");
  }

  const evaluation = await evaluateAnswer({
    question: question.text,
    answerText,
    resumeAnalysis: resume.analysis,
  });

  const answer = await Answer.create({
    question: question._id,
    text: answerText,
    evaluation,
  });

  question.answer = answer._id;
  await question.save();

  // Build history for context-aware follow-up question generation
  const populatedQuestions = await Question.find({ session: session._id }).populate("answer");
  const history = populatedQuestions.map((q) => ({
    question: q.text,
    answer: q.answer ? q.answer.text : null,
  }));

  const generated = await generateQuestion({
    resumeAnalysis: resume.analysis,
    interviewType: session.type,
    history,
  });

  const nextQuestion = await Question.create({
    session: session._id,
    text: generated.question,
    sourceTopic: generated.sourceTopic,
    isFollowUp: generated.isFollowUp,
    parentQuestion: question._id,
    order: populatedQuestions.length,
  });

  session.questions.push(nextQuestion._id);
  await session.save();

  res.json({ answer, nextQuestion });
});

// End the interview session and generate an AI summary
const endInterview = asyncHandler(async (req, res) => {
  const session = await InterviewSession.findOne({
    _id: req.params.sessionId,
    user: req.user._id,
  }).populate({ path: "questions", populate: { path: "answer" } });

  if (!session) {
    res.status(404);
    throw new Error("Interview session not found");
  }

  const questionsAndAnswers = session.questions.map((q) => ({
    question: q.text,
    answer: q.answer ? q.answer.text : null,
    score: q.answer ? q.answer.evaluation.score : null,
  }));

  const summary = await summarizeSession({ questionsAndAnswers });

  session.status = "completed";
  session.completedAt = new Date();
  session.overallScore = summary.overallScore;
  session.summary = {
    strengths: summary.strengths,
    weaknesses: summary.weaknesses,
    suggestions: summary.suggestions,
  };
  await session.save();

  res.json(session);
});

const getMySessions = asyncHandler(async (req, res) => {
  const sessions = await InterviewSession.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(sessions);
});

const getSessionById = asyncHandler(async (req, res) => {
  const session = await InterviewSession.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate({ path: "questions", populate: { path: "answer" } });

  if (!session) {
    res.status(404);
    throw new Error("Interview session not found");
  }
  res.json(session);
});

module.exports = {
  startInterview,
  submitAnswer,
  endInterview,
  getMySessions,
  getSessionById,
};
