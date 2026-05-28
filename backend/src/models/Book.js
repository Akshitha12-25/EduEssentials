const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, index: true },
    author: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true, index: true },
    condition: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    /** Seller contact phone shown on the book detail page */
    phone: { type: String, trim: true, default: "" },
    imageUrl: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Book", bookSchema);

