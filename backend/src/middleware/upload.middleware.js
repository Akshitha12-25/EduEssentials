const multer = require("multer");
const fs = require("fs");
const path = require("path");

// Must match app.js static: project root /uploads (not backend/uploads).
// __dirname is backend/src/middleware → go up 3 levels to project root.
const uploadsRoot = path.resolve(__dirname, "..", "..", "..", "uploads");

function ensureUploadsDir() {
  if (!fs.existsSync(uploadsRoot)) {
    fs.mkdirSync(uploadsRoot, { recursive: true });
  }
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      ensureUploadsDir();
      cb(null, uploadsRoot);
    } catch (e) {
      cb(e);
    }
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || "");
    const unique = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    cb(null, `book-${unique}${ext}`);
  },
});

const imageFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (allowed.includes(file.mimetype)) return cb(null, true);
  return cb(new Error("Only JPG/PNG/WEBP images are allowed"));
};

const upload = multer({
  storage,
  fileFilter: imageFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
});

module.exports = { upload };

