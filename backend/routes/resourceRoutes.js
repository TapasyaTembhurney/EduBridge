const express = require("express");
const {
  uploadResource,
  getResources,
  getResourceById,
  deleteResource,
} = require("../controllers/resourceController");
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

router.post("/", protect, upload.single("file"), uploadResource);
router.get("/", protect, getResources);
router.get("/:id", protect, getResourceById);
router.delete("/:id", protect, deleteResource);

module.exports = router;
