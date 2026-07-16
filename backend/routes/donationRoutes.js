const express = require("express");
const { body } = require("express-validator");
const { createDonation, getDonations, updateDonation } = require("../controllers/donationController");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");

const router = express.Router();

router.post(
  "/",
  protect,
  [body("type").notEmpty().withMessage("Donation type is required")],
  validate,
  createDonation
);

router.get("/", protect, getDonations);
router.put("/:id", protect, updateDonation);

module.exports = router;
