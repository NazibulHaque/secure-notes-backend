const express = require("express");
const protect = require("../middleware/authMiddleware");
const {
  listNotes,
  createNote,
  getNote,
  updateNote,
  deleteNote
} = require("../controllers/noteController");

const router = express.Router();

router.use(protect);
router.route("/")
  .get(listNotes)
  .post(createNote);

router.route("/:id")
  .get(getNote)
  .patch(updateNote)
  .delete(deleteNote);

module.exports = router;