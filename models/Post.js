const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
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

// Supports matching posts by author in $lookup and per-author post ordering.
postSchema.index({ user: 1, createdAt: -1, _id: -1 });

// Supports the public all-posts list sorted newest-first.
postSchema.index({ createdAt: -1, _id: -1 });

module.exports = mongoose.model("Post", postSchema);