const mongoose = require("mongoose");
const Note = require("../models/Note");
const { getPagination, paginationMeta } = require("../utils/pagination");

async function listNotes(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const isAdmin = req.user.role === "admin";
    const filter = isAdmin ? {} : { user: req.user._id };

    const [notes, total] = await Promise.all([
      Note.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .populate("user", "name email")
        .lean(),
      Note.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      data: notes,
      pagination: paginationMeta(page, limit, total)
    });
  } catch (error) {
    next(error);
  }
}

async function createNote(req, res, next) {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: "Title and content are required"
      });
    }

    // Always use the authenticated user's ID, never a client-supplied owner ID.
    const note = await Note.create({
      title,
      content,
      user: req.user._id
    });

    res.status(201).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
}

async function getNote(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid note ID" });
    }

    const filter = req.user.role === "admin"
      ? { _id: req.params.id }
      : { _id: req.params.id, user: req.user._id };

    const note = await Note.findOne(filter).populate("user", "name email");

    if (!note) {
      return res.status(404).json({ success: false, message: "Note not found" });
    }

    res.status(200).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
}

async function updateNote(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid note ID" });
    }

    const updates = {};
    if (req.body.title !== undefined) updates.title = req.body.title;
    if (req.body.content !== undefined) updates.content = req.body.content;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: "No note fields supplied" });
    }

    // Even admins can only update their own notes under the stated requirements.
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!note) {
      return res.status(404).json({ success: false, message: "Note not found or not owned by you" });
    }

    res.status(200).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
}

async function deleteNote(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid note ID" });
    }

    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!note) {
      return res.status(404).json({ success: false, message: "Note not found or not owned by you" });
    }

    res.status(200).json({ success: true, message: "Note deleted successfully" });
  } catch (error) {
    next(error);
  }
}

module.exports = { listNotes, createNote, getNote, updateNote, deleteNote };