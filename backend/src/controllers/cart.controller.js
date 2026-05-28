const Book = require("../models/Book");
const Cart = require("../models/Cart");

async function getCart(req, res, next) {
  try {
    const cart = await Cart.findOne({ user: req.userId }).populate("items.book");
    return res.json({ success: true, cart: cart || { user: req.userId, items: [] } });
  } catch (err) {
    return next(err);
  }
}

async function addToCart(req, res, next) {
  try {
    const { bookId } = req.body || {};
    const quantity = req.body?.quantity ? Number(req.body.quantity) : 1;

    if (!bookId) return res.status(400).json({ success: false, error: "bookId is required" });
    if (!Number.isFinite(quantity) || quantity < 1) {
      return res.status(400).json({ success: false, error: "quantity must be >= 1" });
    }

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ success: false, error: "Book not found" });

    let cart = await Cart.findOne({ user: req.userId });
    if (!cart) cart = await Cart.create({ user: req.userId, items: [] });

    const idx = cart.items.findIndex((i) => String(i.book) === String(bookId));
    if (idx >= 0) {
      cart.items[idx].quantity += quantity;
    } else {
      cart.items.push({ book: bookId, quantity });
    }

    await cart.save();
    await cart.populate("items.book");

    return res.status(200).json({ success: true, cart });
  } catch (err) {
    return next(err);
  }
}

async function removeFromCart(req, res, next) {
  try {
    const { bookId } = req.params;
    if (!bookId) return res.status(400).json({ success: false, error: "bookId is required" });

    const cart = await Cart.findOne({ user: req.userId });
    if (!cart) return res.json({ success: true, cart: { user: req.userId, items: [] } });

    cart.items = cart.items.filter((i) => String(i.book) !== String(bookId));
    await cart.save();
    await cart.populate("items.book");

    return res.json({ success: true, cart });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getCart, addToCart, removeFromCart };

