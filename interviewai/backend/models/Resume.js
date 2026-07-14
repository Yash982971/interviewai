const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    fileName: { type: String, required: true },
    rawText: { type: String, required: true },
    analysis: {
      skills: [String],
      programmingLanguages: [String],
      technologies: [String],
      projects: [
        {
          name: String,
          description: String,
          technologies: [String],
        },
      ],
      workExperience: [
        {
          company: String,
          role: String,
          duration: String,
          responsibilities: [String],
        },
      ],
      education: [
        {
          institution: String,
          degree: String,
          year: String,
        },
      ],
      certifications: [String],
      softSkills: [String],
      achievements: [String],
      missingSkills: [String],
      weakAreas: [String],
      resumeScore: { type: Number, default: 0 },
      atsScore: { type: Number, default: 0 },
      suggestedImprovements: [String],
      missingKeywords: [String],
      recommendedProjects: [String],
      learningRoadmap: [String],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resume", resumeSchema);
