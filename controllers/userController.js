const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");
const { getPagination, paginationMeta } = require("../utils/pagination");

async function getMyProfile(req, res) {
  res.status(200).json({
    success: true,
    data: req.user
  });
}

async function listUsers(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const [users, total] = await Promise.all([
      User.find()
        .select("name email role interests createdAt updatedAt")
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments()
    ]);

    res.status(200).json({
      success: true,
      data: users,
      pagination: paginationMeta(page, limit, total)
    });
  } catch (error) {
    next(error);
  }
}

async function getUserById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid user ID" });
    }

    const user = await User.findById(req.params.id)
      .select("name email role interests createdAt updatedAt")
      .lean();

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}

async function createUser(req, res, next) {
  try {
    const { name, email, password, role, interests } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required"
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters"
      });
    }

    if (role !== undefined && !["user", "admin"].includes(role)) {
      return res.status(400).json({ success: false, message: "Invalid role" });
    }

    const user = await User.create({
      name,
      email: String(email).trim().toLowerCase(),
      password: await bcrypt.hash(password, 12),
      role: role || "user",
      interests: Array.isArray(interests) ? interests : []
    });

    res.status(201).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        interests: user.interests
      }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "Email already exists" });
    }
    next(error);
  }
}

async function updateUser(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid user ID" });
    }

    const allowed = {};
    const { name, email, role, interests, password } = req.body;

    if (name !== undefined) allowed.name = name;
    if (email !== undefined) allowed.email = String(email).trim().toLowerCase();
    if (role !== undefined) {
      if (!["user", "admin"].includes(role)) {
        return res.status(400).json({ success: false, message: "Invalid role" });
      }
      allowed.role = role;
    }
    if (interests !== undefined) {
      if (!Array.isArray(interests)) {
        return res.status(400).json({ success: false, message: "Interests must be an array" });
      }
      allowed.interests = interests;
    }
    if (password !== undefined) {
      if (typeof password !== "string" || password.length < 8) {
        return res.status(400).json({ success: false, message: "Password must contain at least 8 characters" });
      }
      allowed.password = await bcrypt.hash(password, 12);
    }

    if (Object.keys(allowed).length === 0) {
      return res.status(400).json({ success: false, message: "No valid fields supplied" });
    }

    const user = await User.findByIdAndUpdate(req.params.id, allowed, {
      new: true,
      runValidators: true
    }).select("name email role interests createdAt updatedAt");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "Email already exists" });
    }
    next(error);
  }
}

async function deleteUser(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid user ID" });
    }

    if (req.params.id === String(req.user._id)) {
      return res.status(400).json({ success: false, message: "You cannot delete your own admin account" });
    }

    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Remove dependent data so the deleted user's private data is not orphaned.
    const Note = require("../models/Note");
    const Post = require("../models/Post");
    await Promise.all([
      Note.deleteMany({ user: user._id }),
      Post.deleteMany({ user: user._id })
    ]);

    res.status(200).json({ success: true, message: "User and their notes/posts deleted" });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getMyProfile,
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};