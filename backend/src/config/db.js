const mongoose = require("mongoose");

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI in environment");
  }

  mongoose.set("strictQuery", true);

  // Mongoose 9 uses the new URL parser internally; options here are mostly for clarity/back-compat.
  await mongoose.connect(uri);

  return mongoose.connection;
}

module.exports = { connectDB };

