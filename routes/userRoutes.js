const express = require("express");
const protect = require("../middleware/authMiddleware");
const requireAdmin = require("../middleware/adminMiddleware");
const {
  getMyProfile,
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
} = require("../controllers/userController");

const router = express.Router();

router.use(protect);
router.get("/me", getMyProfile);
router.get("/", requireAdmin, listUsers);
router.post("/", requireAdmin, createUser);
router.get("/:id", requireAdmin, getUserById);
router.patch("/:id", requireAdmin, updateUser);
router.delete("/:id", requireAdmin, deleteUser);

module.exports = router;