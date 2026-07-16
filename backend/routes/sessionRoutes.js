const express = require("express");
const { body } = require("express-validator");
const {
  createSession,
  getSessions,
  getSessionById,
  updateSession,
  deleteSession,
} = require("../controllers/sessionController");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");

const router = express.Router();

router.post(
  "/",
  protect,
  [
    body("child").notEmpty().withMessage("Child id is required"),
    body("subject").notEmpty().withMessage("Subject is required"),
    body("scheduledDate").notEmpty().withMessage("Scheduled date is required"),
  ],
  validate,
  createSession
);

router.get("/", protect, getSessions);
router.get("/:id", protect, getSessionById);
router.put("/:id", protect, updateSession);
router.delete("/:id", protect, deleteSession);

module.exports = router;
