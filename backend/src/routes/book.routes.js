const express = require("express");

const { requireAuth } = require("../middleware/auth.middleware");
const { upload } = require("../middleware/upload.middleware");
const {
  addBook,
  getBooks,
  getMyBooks,
  getBookById,
  updateBook,
  deleteBook,
} = require("../controllers/book.controller");

const router = express.Router();

// Add book (with image)
router.post("/", requireAuth, upload.single("image"), addBook);

// List/search books
router.get("/", getBooks);

// My listings (must be before /:bookId)
router.get("/mine", requireAuth, getMyBooks);

// Single book & update (/:bookId after static paths)
router.get("/:bookId", getBookById);
router.patch("/:bookId", requireAuth, upload.single("image"), updateBook);

// Delete book (only seller)
router.delete("/:bookId", requireAuth, deleteBook);

module.exports = { bookRouter: router };

