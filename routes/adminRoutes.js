const express = require("express");
const protect = require("../middleware/authMiddleware");
const requireAdmin = require("../middleware/adminMiddleware");
const {
  groupUsersByInterests,
  getPostsForUser
} = require("../controllers/adminController");

const router = express.Router();

router.use(protect, requireAdmin);
router.get("/interests", groupUsersByInterests);
router.get("/users/:userId/posts", getPostsForUser);

module.exports = router;