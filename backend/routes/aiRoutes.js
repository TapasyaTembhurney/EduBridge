
const express = require("express");

const { generateQuiz } = require("../controllers/aiController");
const { protect } = require("../middleware/auth");

const router = express.Router();

// POST /api/ai/generate-quiz
router.post("/generate-quiz", protect, generateQuiz);

module.exports = router;
