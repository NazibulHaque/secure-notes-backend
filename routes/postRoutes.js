const express = require("express");
const protect = require("../middleware/authMiddleware");
const {
  listPublicPosts,
  createPost
} = require("../controllers/postController");

const router = express.Router();

// Posts are publicly readable; creating a post requires authentication.
router.get("/", listPublicPosts);
router.post("/", protect, createPost);

module.exports = router;