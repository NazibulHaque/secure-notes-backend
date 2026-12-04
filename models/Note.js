const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },
    content: {
      type: String,
      required: true,
      maxlength: 20000
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

// Supports a user's own notes, sorted newest-first.
noteSchema.index({ user: 1, createdAt: -1, _id: -1 });

// Supports the admin's all-notes list, sorted newest-first.
noteSchema.index({ createdAt: -1, _id: -1 });

module.exports = mongoose.model("Note", noteSchema);