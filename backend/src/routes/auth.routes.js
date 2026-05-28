const express = require("express");

const { requireAuth } = require("../middleware/auth.middleware");
const { register, login, getMe } = require("../controllers/auth.controller");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", requireAuth, getMe);

module.exports = { authRouter: router };

