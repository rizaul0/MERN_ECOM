const express = require("express");

const {
  createReview,
  getProductReviews,
  getReviewById,
  updateReview,
  deleteReview,
} = require("../controllers/reviewController.js");

const { protect } = require("../middleware/authMiddleware.js");

const router = express.Router();

// Create review
router.post("/", protect, createReview);

// Get all reviews for a product
router.get("/product/:productId", getProductReviews);

// Get single review
router.get("/:id", getReviewById);

// Update review
router.put("/:id", protect, updateReview);

// Delete review
router.delete("/:id", protect, deleteReview);

module.exports = router;