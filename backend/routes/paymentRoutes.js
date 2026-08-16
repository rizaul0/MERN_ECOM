
const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware.js");

const { createOrder, verifyPayment } = require("../controllers/paymentController.js");
router.post("/order", protect ,createOrder);
router.post("/verify",protect, verifyPayment);

module.exports = router;
