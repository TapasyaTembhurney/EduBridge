const express = require("express");
const { getUsers, updateProfile, getUserById } = require("../controllers/userController");
const { protect, admin } = require("../middleware/auth");

const router = express.Router();

router.get("/", protect, admin, getUsers);
router.put("/profile", protect, updateProfile);
router.get("/:id", protect, getUserById);

module.exports = router;
