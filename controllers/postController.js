const Post = require("../models/Post");
const { getPagination, paginationMeta } = require("../utils/pagination");

async function listPublicPosts(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const [posts, total] = await Promise.all([
      Post.find()
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .populate("user", "name")
        .lean(),
      Post.countDocuments()
    ]);

    res.status(200).json({
      success: true,
      data: posts,
      pagination: paginationMeta(page, limit, total)
    });
  } catch (error) {
    next(error);
  }
}

async function createPost(req, res, next) {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: "Title and content are required"
      });
    }

    const post = await Post.create({
      title,
      content,
      user: req.user._id
    });

    res.status(201).json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
}

module.exports = { listPublicPosts, createPost };