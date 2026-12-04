const mongoose = require("mongoose");
const User = require("../models/User");
const { getPagination } = require("../utils/pagination");

// Scenario 1: Exactly one User.aggregate() call.
// Pagination is performed within the same aggregation pipeline.
async function groupUsersByInterests(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);

    const groups = await User.aggregate([
      { $unwind: "$interests" },
      {
        $group: {
          _id: "$interests",
          users: {
            $push: {
              id: "$_id",
              name: "$name",
              email: "$email"
            }
          },
          totalUsers: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      { $skip: skip },
      { $limit: limit }
    ]);

    res.status(200).json({
      success: true,
      data: groups,
      pagination: { page, limit }
    });
  } catch (error) {
    next(error);
  }
}

// Scenario 2: One aggregation pipeline with $lookup.
// The foreign collection is "posts" (Mongoose model Post).
// The nested pipeline sorts and paginates the matched user's posts.
async function getPostsForUser(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.userId)) {
      return res.status(400).json({ success: false, message: "Invalid user ID" });
    }

    const { page, limit, skip } = getPagination(req.query);
    const userId = new mongoose.Types.ObjectId(req.params.userId);

    const result = await User.aggregate([
      { $match: { _id: userId } },
      {
        $lookup: {
          from: "posts",
          let: { selectedUserId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$user", "$$selectedUserId"] }
              }
            },
            { $sort: { createdAt: -1, _id: -1 } },
            { $skip: skip },
            { $limit: limit },
            {
              $project: {
                title: 1,
                content: 1,
                user: 1,
                createdAt: 1,
                updatedAt: 1
              }
            }
          ],
          as: "posts"
        }
      },
      {
        $project: {
          name: 1,
          email: 1,
          posts: 1
        }
      }
    ]);

    if (result.length === 0) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      data: result[0],
      pagination: { page, limit }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { groupUsersByInterests, getPostsForUser };