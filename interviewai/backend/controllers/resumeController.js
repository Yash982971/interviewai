const fs = require("fs");
const Resume = require("../models/Resume");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { extractTextFromFile } = require("../services/resumeParserService");
const { analyzeResume } = require("../services/openaiService");

const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("No file uploaded");
  }

  const rawText = await extractTextFromFile(req.file.path);

  if (!rawText || rawText.trim().length < 50) {
    fs.unlink(req.file.path, () => {});
    res.status(400);
    throw new Error("Could not extract meaningful text from this file");
  }

  const analysis = await analyzeResume(rawText);

  const resume = await Resume.create({
    user: req.user._id,
    fileName: req.file.originalname,
    rawText,
    analysis,
  });

  req.user.activeResume = resume._id;
  await req.user.save();

  // Clean up the uploaded file from disk after extraction (text is stored in DB)
  fs.unlink(req.file.path, () => {});

  res.status(201).json(resume);
});

const getMyResumes = asyncHandler(async (req, res) => {
  const resumes = await Resume.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(resumes);
});

const getResumeById = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
  if (!resume) {
    res.status(404);
    throw new Error("Resume not found");
  }
  res.json(resume);
});

const setActiveResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
  if (!resume) {
    res.status(404);
    throw new Error("Resume not found");
  }
  req.user.activeResume = resume._id;
  await req.user.save();
  res.json({ message: "Active resume updated", activeResume: resume._id });
});

module.exports = { uploadResume, getMyResumes, getResumeById, setActiveResume };
