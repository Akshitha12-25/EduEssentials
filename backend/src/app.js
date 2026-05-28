const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");

const { healthRouter } = require("./routes/health.routes");

// Route modules (implemented next in this project).
const { authRouter } = require("./routes/auth.routes");
const { bookRouter } = require("./routes/book.routes");
const { cartRouter } = require("./routes/cart.routes");
const { messageRouter } = require("./routes/message.routes");

const { errorHandler } = require("./middleware/errorHandler");

const app = express();

// Allow images at /uploads to load from the Vite dev origin (different port).
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(cors());
app.use(morgan("dev"));
app.use(express.json({ limit: "2mb" }));

// Serve uploaded images.
app.use(
  "/uploads",
  express.static(path.join(__dirname, "..", "..", "uploads"))
);

app.get("/", (req, res) => res.json({ success: true, name: "EduEssentials API" }));

app.use("/api/health", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api/books", bookRouter);
app.use("/api/cart", cartRouter);
app.use("/api/messages", messageRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: "Route not found" });
});

app.use(errorHandler);

module.exports = { app };

