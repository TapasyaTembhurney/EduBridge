const Post = require("../models/Post");

// @desc    Create a community feed post
// @route   POST /api/posts
const createPost = async (req, res, next) => {
  try {
    const post = await Post.create({
      author: req.user._id,
      content: req.body.content,
      image: req.body.image || "",
    });
    const populated = await post.populate("author", "name avatar");
    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Get community feed (paginated)
// @route   GET /api/posts
const getPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const posts = await Post.find()
      .populate("author", "name avatar")
      .populate("comments.user", "name avatar")
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Post.countDocuments();

    res.json({ success: true, count: posts.length, total, page, data: posts });
  } catch (error) {
    next(error);
  }
};

// @desc    Like / unlike a post
// @route   PUT /api/posts/:id/like
const toggleLike = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found" });

    const index = post.likes.findIndex((id) => id.toString() === req.user._id.toString());
    if (index === -1) {
      post.likes.push(req.user._id);
    } else {
      post.likes.splice(index, 1);
    }
    await post.save();

    res.json({ success: true, data: { likesCount: post.likes.length, liked: index === -1 } });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a comment to a post
// @route   POST /api/posts/:id/comments
const addComment = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found" });

    post.comments.push({ user: req.user._id, text: req.body.text });
    await post.save();
    const populated = await post.populate("comments.user", "name avatar");

    res.status(201).json({ success: true, data: populated.comments });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a post (author or admin only)
// @route   DELETE /api/posts/:id
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found" });

    if (post.author.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized to delete this post" });
    }

    await post.deleteOne();
    res.json({ success: true, message: "Post deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = { createPost, getPosts, toggleLike, addComment, deletePost };
