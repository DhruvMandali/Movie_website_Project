const express = require("express");
const router = express.Router();

const { registerUser,loginUser,getProfile,   forgotPassword } = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

//registrer rout
router.post("/register", registerUser);

//loginrout
router.post("/login", loginUser);
// forgetPassword
router.post("/forgot-password", forgotPassword);


// Protected route
router.get("/profile", authMiddleware, getProfile);
module.exports = router;   

