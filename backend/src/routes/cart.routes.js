const express = require("express");

const { requireAuth } = require("../middleware/auth.middleware");
const { getCart, addToCart, removeFromCart } = require("../controllers/cart.controller");

const router = express.Router();

router.get("/", requireAuth, getCart);
router.post("/items", requireAuth, addToCart);
router.delete("/items/:bookId", requireAuth, removeFromCart);

module.exports = { cartRouter: router };

