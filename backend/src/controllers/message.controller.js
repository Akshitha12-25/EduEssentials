const Book = require("../models/Book");
const Message = require("../models/Message");
const User = require("../models/User");

async function sendMessage(req, res, next) {
  try {
    const { bookId } = req.params;
    const { content } = req.body || {};

    if (!bookId) return res.status(400).json({ success: false, error: "bookId is required" });
    if (!content || !String(content).trim()) {
      return res.status(400).json({ success: false, error: "content is required" });
    }

    const book = await Book.findById(bookId).populate("seller");
    if (!book) return res.status(404).json({ success: false, error: "Book not found" });

    const fromUserId = req.userId;
    const toUserId = String(book.seller._id);

    if (String(fromUserId) === toUserId) {
      return res.status(400).json({ success: false, error: "You cannot message yourself" });
    }

    // Ensure seller exists (should by schema ref, but be safe).
    await User.findById(toUserId);

    const message = await Message.create({
      fromUser: fromUserId,
      toUser: toUserId,
      book: bookId,
      content: String(content).trim(),
    });

    return res.status(201).json({
      success: true,
      message,
    });
  } catch (err) {
    return next(err);
  }
}

async function replyToUser(req, res, next) {
  try {
    const { toUserId, content, bookId } = req.body || {};

    if (!toUserId) {
      return res.status(400).json({ success: false, error: "toUserId is required" });
    }
    if (!content || !String(content).trim()) {
      return res.status(400).json({ success: false, error: "content is required" });
    }

    if (String(toUserId) === String(req.userId)) {
      return res.status(400).json({ success: false, error: "You cannot message yourself" });
    }

    const recipient = await User.findById(toUserId);
    if (!recipient) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    let bookRef;
    if (bookId) {
      const book = await Book.findById(bookId);
      if (book) bookRef = bookId;
    }

    const message = await Message.create({
      fromUser: req.userId,
      toUser: toUserId,
      book: bookRef,
      content: String(content).trim(),
    });

    const populated = await Message.findById(message._id)
      .populate("fromUser", "name email")
      .populate("toUser", "name email")
      .populate("book", "title price category imageUrl phone");

    return res.status(201).json({ success: true, message: populated });
  } catch (err) {
    return next(err);
  }
}

async function getMyMessages(req, res, next) {
  try {
    const messages = await Message.find({
      $or: [{ fromUser: req.userId }, { toUser: req.userId }],
    })
      .populate("fromUser", "name email")
      .populate("toUser", "name email")
      .populate("book", "title price category imageUrl phone")
      .sort({ createdAt: -1 });

    return res.json({ success: true, messages });
  } catch (err) {
    return next(err);
  }
}

module.exports = { sendMessage, replyToUser, getMyMessages };

