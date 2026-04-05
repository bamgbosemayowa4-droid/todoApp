const express = require("express");

const authController = require("../controllers/authController");

const router = express.Router();

router.get("/signup", authController.renderSignup);
router.post("/signup", authController.signup);
router.get("/login", authController.renderLogin);
router.post("/login", authController.login);
router.post("/logout", authController.logout);

module.exports = router;
