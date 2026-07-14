const express = require("express");
const {
  uploadResume,
  getMyResumes,
  getResumeById,
  setActiveResume,
} = require("../controllers/resumeController");
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

router.use(protect);
router.post("/upload", upload.single("resume"), uploadResume);
router.get("/", getMyResumes);
router.get("/:id", getResumeById);
router.patch("/:id/activate", setActiveResume);

module.exports = router;
