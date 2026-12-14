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

// POST /api/resources
router.post(
  "/",
  protect,
  upload.single("file"),
  uploadResource
);

// GET /api/resources
router.get(
  "/",
  protect,
  getResources
);

// GET /api/resources/:id
router.get(
  "/:id",
  protect,
  getResourceById
);

// DELETE /api/resources/:id
router.delete(
  "/:id",
  protect,
  deleteResource
);

module.exports = router;