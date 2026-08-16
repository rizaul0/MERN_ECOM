const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware.js");
const { loginUser, registerUser ,getUsers ,OTPVerification,updateProfile,getProfile} = require("../controllers/authController.js");
const { admin } = require("../middleware/adminMiddleware.js");

router.post("/login",loginUser); 
router.post("/register",registerUser);
router.post("/otp",OTPVerification);
router.put(
  "/profile",
  protect,
  updateProfile
);
router.get("/profile",protect,getProfile);
router.get('/users', protect,admin, getUsers); // Assuming you want to handle fetching all users via a different endpoint
module.exports = router;
