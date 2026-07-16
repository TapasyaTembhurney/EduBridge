const express = require("express");
const { body } = require("express-validator");
const {
  registerChild,
  getChildren,
  getChildById,
  updateChild,
  deleteChild,
  matchVolunteer,
} = require("../controllers/childController");
const { protect, admin } = require("../middleware/auth");
const validate = require("../middleware/validate");

const router = express.Router();

router.post(
  "/",
  protect,
  [
    body("name").notEmpty().withMessage("Child's name is required"),
    body("age").isInt({ min: 3, max: 18 }).withMessage("Age must be between 3 and 18"),
    body("guardianName").notEmpty().withMessage("Guardian name is required"),
    body("guardianPhone").notEmpty().withMessage("Guardian phone is required"),
    body("address").notEmpty().withMessage("Address is required"),
  ],
  validate,
  registerChild
);

router.get("/", protect, getChildren);
router.get("/:id", protect, getChildById);
router.put("/:id", protect, updateChild);
router.delete("/:id", protect, admin, deleteChild);
router.post("/:id/match", protect, matchVolunteer);

module.exports = router;
