const Book = require("../models/Book");

async function addBook(req, res, next) {
  try {
    const { title, author, price, category, condition, description, phone } = req.body || {};

    if (!title || !author || price === undefined || !category || !condition || !description) {
      return res
        .status(400)
        .json({ success: false, error: "title, author, price, category, condition, description are required" });
    }

    if (!phone || !String(phone).trim()) {
      return res.status(400).json({ success: false, error: "phone is required" });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, error: "Image upload is required" });
    }

    const imageUrl = `/uploads/${req.file.filename}`;

    const book = await Book.create({
      seller: req.userId,
      title: title.trim(),
      author: author.trim(),
      price: Number(price),
      category: category.trim(),
      condition: condition.trim(),
      description: description.trim(),
      phone: String(phone).trim(),
      imageUrl,
    });

    return res.status(201).json({ success: true, book });
  } catch (err) {
    return next(err);
  }
}

async function getBooks(req, res, next) {
  try {
    const { q, category } = req.query || {};

    const filter = {};

    if (category && String(category).trim()) {
      const cat = String(category).trim();
      // Case-insensitive match for category.
      filter.category = { $regex: cat, $options: "i" };
    }

    if (q && String(q).trim()) {
      const term = String(q).trim();
      filter.$or = [
        { title: { $regex: term, $options: "i" } },
        { author: { $regex: term, $options: "i" } },
      ];
    }

    // Omit phone on public listing (shown only on book detail page)
    const books = await Book.find(filter).select("-phone").sort({ createdAt: -1 });
    return res.json({ success: true, books });
  } catch (err) {
    return next(err);
  }
}

async function getMyBooks(req, res, next) {
  try {
    const books = await Book.find({ seller: req.userId }).sort({ createdAt: -1 });
    return res.json({ success: true, books });
  } catch (err) {
    return next(err);
  }
}

async function getBookById(req, res, next) {
  try {
    const { bookId } = req.params;
    const book = await Book.findById(bookId).populate("seller", "name email");
    if (!book) return res.status(404).json({ success: false, error: "Book not found" });
    return res.json({ success: true, book });
  } catch (err) {
    return next(err);
  }
}

async function updateBook(req, res, next) {
  try {
    const { bookId } = req.params;
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ success: false, error: "Book not found" });

    if (String(book.seller) !== String(req.userId)) {
      return res.status(403).json({ success: false, error: "Not allowed" });
    }

    const { title, author, price, category, condition, description, phone } = req.body || {};

    if (title !== undefined && String(title).trim()) book.title = String(title).trim();
    if (author !== undefined && String(author).trim()) book.author = String(author).trim();
    if (price !== undefined && price !== "") {
      const n = Number(price);
      if (!Number.isFinite(n) || n < 0) {
        return res.status(400).json({ success: false, error: "Invalid price" });
      }
      book.price = n;
    }
    if (category !== undefined && String(category).trim()) book.category = String(category).trim();
    if (condition !== undefined && String(condition).trim()) book.condition = String(condition).trim();
    if (description !== undefined && String(description).trim()) book.description = String(description).trim();
    if (phone !== undefined) {
      const p = String(phone).trim();
      if (!p) return res.status(400).json({ success: false, error: "phone is required" });
      book.phone = p;
    }

    if (req.file) {
      book.imageUrl = `/uploads/${req.file.filename}`;
    }

    await book.save();
    return res.json({ success: true, book });
  } catch (err) {
    return next(err);
  }
}

async function deleteBook(req, res, next) {
  try {
    const { bookId } = req.params;
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ success: false, error: "Book not found" });

    if (String(book.seller) !== String(req.userId)) {
      return res.status(403).json({ success: false, error: "Not allowed" });
    }

    await book.deleteOne();
    return res.json({ success: true, message: "Book deleted" });
  } catch (err) {
    return next(err);
  }
}

module.exports = { addBook, getBooks, getMyBooks, getBookById, updateBook, deleteBook };

