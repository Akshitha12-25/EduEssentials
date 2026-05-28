const express = require("express");

const { requireAuth } = require("../middleware/auth.middleware");
const { sendMessage, replyToUser, getMyMessages } = require("../controllers/message.controller");

const router = express.Router();

// Must be before /:bookId so "reply" is not treated as an ObjectId
router.post("/reply", requireAuth, replyToUser);
router.post("/:bookId", requireAuth, sendMessage);
router.get("/", requireAuth, getMyMessages);

module.exports = { messageRouter: router };

