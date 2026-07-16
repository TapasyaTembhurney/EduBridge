const express = require("express");
const { body } = require("express-validator");
const { createPost, getPosts, toggleLike, addComment, deletePost } = require("../controllers/postController");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");

const router = express.Router();

router.post(
  "/",
  protect,
  [body("content").notEmpty().withMessage("Post content is required")],
  validate,
  createPost
);

router.get("/", protect, getPosts);
router.put("/:id/like", protect, toggleLike);
router.post(
  "/:id/comments",
  protect,
  [body("text").notEmpty().withMessage("Comment text is required")],
  validate,
  addComment
);
router.delete("/:id", protect, deletePost);

module.exports = router;
