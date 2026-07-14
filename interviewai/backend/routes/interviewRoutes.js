const express = require("express");
const {
  startInterview,
  submitAnswer,
  endInterview,
  getMySessions,
  getSessionById,
} = require("../controllers/interviewController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);
router.post("/start", startInterview);
router.post("/answer", submitAnswer);
router.post("/:sessionId/end", endInterview);
router.get("/", getMySessions);
router.get("/:id", getSessionById);

module.exports = router;
