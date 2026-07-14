const OpenAI = require("openai");

// Supports OpenAI, Google Gemini, and Groq — all three expose an
// OpenAI-compatible /chat/completions endpoint. This file tries providers
// in order and automatically falls back to the next one if a call fails
// (e.g. rate limited / busy / key missing).

const PROVIDER_CONFIG = {
  gemini: {
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  },
  groq: {
    baseURL: "https://api.groq.com/openai/v1",
    apiKey: process.env.GROQ_API_KEY,
    model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
  },
  openai: {
    baseURL: undefined, // openai package defaults to https://api.openai.com/v1
    apiKey: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
  },
};

// Order in which providers are tried. Change via .env, e.g.
// AI_PROVIDER_ORDER=groq,gemini,openai
const ORDER = (process.env.AI_PROVIDER_ORDER || "gemini,groq,openai")
  .split(",")
  .map((p) => p.trim().toLowerCase())
  .filter((p) => PROVIDER_CONFIG[p]);

// Only attempt providers that actually have a key set in .env
const AVAILABLE_PROVIDERS = ORDER.filter((name) => !!PROVIDER_CONFIG[name].apiKey);

if (AVAILABLE_PROVIDERS.length === 0) {
  throw new Error(
    "No AI provider API key found. Set GEMINI_API_KEY, GROQ_API_KEY, or OPENAI_API_KEY in .env"
  );
}

const clients = {};
function getClient(providerName) {
  if (!clients[providerName]) {
    const cfg = PROVIDER_CONFIG[providerName];
    clients[providerName] = new OpenAI({ apiKey: cfg.apiKey, baseURL: cfg.baseURL });
  }
  return clients[providerName];
}

/**
 * Strip ```json fences if the model ignores json_object mode and wraps
 * its output in markdown anyway (happens occasionally with Gemini/Groq).
 */
function cleanJSON(raw) {
  return raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
}

/**
 * Try each available provider in order until one succeeds.
 * Falls through on rate limits (429), server errors (5xx), timeouts, or
 * invalid JSON responses. Throws only if every provider fails.
 */
async function askForJSON(systemPrompt, userPrompt) {
  let lastError;

  for (const providerName of AVAILABLE_PROVIDERS) {
    const cfg = PROVIDER_CONFIG[providerName];
    try {
      const client = getClient(providerName);
      const completion = await client.chat.completions.create({
        model: cfg.model,
        temperature: 0.4,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
      });

      const raw = cleanJSON(completion.choices[0].message.content);
      const parsed = JSON.parse(raw); // throws if invalid -> falls to next provider
      console.log(`[AI] Answered by: ${providerName}`);
      return parsed;
    } catch (err) {
      const status = err?.status || err?.response?.status;
      console.warn(`[AI] Provider "${providerName}" failed (${status || err.message}). Trying next...`);
      lastError = err;
      continue; // try next provider in the list
    }
  }

  throw new Error(
    `All AI providers failed. Last error: ${lastError?.message || "unknown error"}`
  );
}

/**
 * Analyze resume text and extract a structured profile.
 */
async function analyzeResume(resumeText) {
  const systemPrompt = `You are an expert technical recruiter and resume analyst.
Extract structured information from the candidate's resume and evaluate it.
Respond ONLY with a JSON object matching this exact shape:
{
  "skills": string[],
  "programmingLanguages": string[],
  "technologies": string[],
  "projects": [{ "name": string, "description": string, "technologies": string[] }],
  "workExperience": [{ "company": string, "role": string, "duration": string, "responsibilities": string[] }],
  "education": [{ "institution": string, "degree": string, "year": string }],
  "certifications": string[],
  "softSkills": string[],
  "achievements": string[],
  "missingSkills": string[],
  "weakAreas": string[],
  "resumeScore": number,
  "atsScore": number,
  "suggestedImprovements": string[],
  "missingKeywords": string[],
  "recommendedProjects": string[],
  "learningRoadmap": string[]
}
Scores are 0-100. Be specific and honest about weaknesses.`;

  return askForJSON(systemPrompt, `Resume text:\n\n${resumeText}`);
}

/**
 * Generate the next interview question based on resume + interview type + history.
 */
async function generateQuestion({ resumeAnalysis, interviewType, history }) {
  const systemPrompt = `You are a rigorous, realistic technical/behavioral interviewer.
Generate exactly ONE next interview question for the candidate, grounded ONLY in the
resume details provided (skills, projects, work experience) and the requested interview type.
If the previous answer in history reveals a technology, tool, or decision (e.g. "I used Redux"),
prefer generating a natural, probing follow-up question about that specific detail, the way
a real interviewer would ("Why Redux over Context API?", "Explain how X works internally").
Vary question depth and don't repeat prior questions.
Respond ONLY with JSON: { "question": string, "sourceTopic": string, "isFollowUp": boolean }`;

  const userPrompt = `Interview type: ${interviewType}

Resume analysis (JSON):
${JSON.stringify(resumeAnalysis)}

Conversation so far (question/answer pairs, oldest first):
${JSON.stringify(history)}`;

  return askForJSON(systemPrompt, userPrompt);
}

/**
 * Evaluate a candidate's answer to a specific question.
 */
async function evaluateAnswer({ question, answerText, resumeAnalysis }) {
  const systemPrompt = `You are an expert interview coach grading a candidate's spoken/written answer.
Score fairly but critically. Respond ONLY with JSON matching:
{
  "score": number (0-10),
  "technicalAccuracy": number (0-10),
  "confidence": number (0-10),
  "communication": number (0-10),
  "grammar": number (0-10),
  "fluency": number (0-10),
  "completeness": number (0-10),
  "suggestions": string[],
  "idealAnswer": string,
  "betterApproach": string
}`;

  const userPrompt = `Question: ${question}

Candidate's answer: ${answerText}

Relevant resume context: ${JSON.stringify(resumeAnalysis)}`;

  return askForJSON(systemPrompt, userPrompt);
}

/**
 * Summarize a completed interview session (strengths, weaknesses, suggestions).
 */
async function summarizeSession({ questionsAndAnswers }) {
  const systemPrompt = `You are an interview coach. Summarize the candidate's overall performance
across this interview session. Respond ONLY with JSON:
{ "overallScore": number (0-10), "strengths": string[], "weaknesses": string[], "suggestions": string[] }`;

  return askForJSON(systemPrompt, JSON.stringify(questionsAndAnswers));
}

module.exports = {
  analyzeResume,
  generateQuestion,
  evaluateAnswer,
  summarizeSession,
};