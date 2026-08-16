const express = require("express");

const router = express.Router();

const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} = require("../controllers/cartController");

const { protect } =
  require("../middleware/authMiddleware");


// Get current user's cart
router.get(
  "/",
  protect,
  getCart
);


// Add product
router.post(
  "/",
  protect,
  addToCart
);


// Update quantity
router.put(
  "/",
  protect,
  updateCartItem
);


// Remove product
router.delete(
  "/:productId",
  protect,
  removeFromCart
);


// Clear cart
router.delete(
  "/",
  protect,
  clearCart
);


module.exports = router;