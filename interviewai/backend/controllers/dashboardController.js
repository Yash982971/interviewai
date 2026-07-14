const InterviewSession = require("../models/InterviewSession");
const Resume = require("../models/Resume");
const asyncHandler = require("../utils/asyncHandler");

const getDashboardStats = asyncHandler(async (req, res) => {
  const sessions = await InterviewSession.find({ user: req.user._id }).sort({ createdAt: 1 });
  const resume = req.user.activeResume
    ? await Resume.findById(req.user.activeResume)
    : null;

  const completed = sessions.filter((s) => s.status === "completed");

  const progressOverTime = completed.map((s) => ({
    date: s.completedAt,
    score: s.overallScore,
  }));

  const avgScore =
    completed.length > 0
      ? completed.reduce((sum, s) => sum + s.overallScore, 0) / completed.length
      : 0;

  const totalQuestions = sessions.reduce((sum, s) => sum + s.questions.length, 0);

  res.json({
    resumeScore: resume?.analysis?.resumeScore || 0,
    atsScore: resume?.analysis?.atsScore || 0,
    strongAreas: resume?.analysis?.skills?.slice(0, 8) || [],
    weakAreas: resume?.analysis?.weakAreas || [],
    suggestedImprovements: resume?.analysis?.suggestedImprovements || [],
    missingKeywords: resume?.analysis?.missingKeywords || [],
    recommendedProjects: resume?.analysis?.recommendedProjects || [],
    learningRoadmap: resume?.analysis?.learningRoadmap || [],
    totalInterviews: sessions.length,
    completedInterviews: completed.length,
    totalQuestionsAnswered: totalQuestions,
    averageScore: Number(avgScore.toFixed(1)),
    progressOverTime,
  });
});

module.exports = { getDashboardStats };
