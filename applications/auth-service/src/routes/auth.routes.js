
const express = require("express");
const authController = require("../controllers/auth.controller");

const router = express.Router();

const authenticateToken = require("../middleware/authenticate-token");

router.get(
    "/me",
    authenticateToken,
    authController.getCurrentUser
);

router.post("/register", authController.register);

router.post("/login", authController.login);

module.exports = router;
