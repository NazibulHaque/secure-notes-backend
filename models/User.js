const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254
    },
    password: {
      type: String,
      required: true,
      select: false
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user"
    },
    interests: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
);

// Supports the admin user list sorted newest-first.
// Email's unique constraint creates the required unique email index.
// MongoDB automatically creates the _id index.
userSchema.index({ createdAt: -1, _id: -1 });

module.exports = mongoose.model("User", userSchema);