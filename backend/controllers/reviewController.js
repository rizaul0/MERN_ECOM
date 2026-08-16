const Review = require("../model/Reviews.js");
const Product = require("../model/products.js");

// =====================================================
// CREATE REVIEW
// =====================================================

const createReview = async (req, res) => {
  try {
    const userId = req.user._id;

    const { productId, rating, comment } = req.body;

    // ---------------------------------------------
    // Validate input
    // ---------------------------------------------

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    if (!comment || comment.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Review comment is required",
      });
    }

    // ---------------------------------------------
    // Check product
    // ---------------------------------------------

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // ---------------------------------------------
    // Check duplicate review
    // ---------------------------------------------

    const existingReview = await Review.findOne({
      product: productId,
      user: userId,
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this product",
      });
    }

    // ---------------------------------------------
    // Create review
    // ---------------------------------------------

    const review = await Review.create({
      product: productId,
      user: userId,
      rating,
      comment: comment.trim(),
    });

    // ---------------------------------------------
    // Recalculate product rating
    // ---------------------------------------------

    const reviews = await Review.find({
      product: productId,
    });

    const numReviews = reviews.length;

    const averageRating =
      reviews.reduce(
        (sum, review) => sum + review.rating,
        0
      ) / numReviews;

    product.rating = Number(averageRating.toFixed(1));
    product.numReviews = numReviews;

    await product.save();

    // ---------------------------------------------
    // Populate user
    // ---------------------------------------------

    await review.populate("user", "name email");

    return res.status(201).json({
      success: true,
      message: "Review added successfully",
      review,
    });
  } catch (error) {
    console.error("CREATE REVIEW ERROR:", error);

    return res.status(500).json({
      success: false,
      message:
        error.message || "Failed to create review",
    });
  }
};

// =====================================================
// GET PRODUCT REVIEWS
// =====================================================

const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;

    // ---------------------------------------------
    // Check product
    // ---------------------------------------------

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // ---------------------------------------------
    // Get reviews
    // ---------------------------------------------

    const reviews = await Review.find({
      product: productId,
    })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,

      count: reviews.length,

      reviews,
    });
  } catch (error) {
    console.error(
      "GET PRODUCT REVIEWS ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message || "Failed to get reviews",
    });
  }
};

// =====================================================
// GET SINGLE REVIEW
// =====================================================

const getReviewById = async (req, res) => {
  try {
    const { id } = req.params;

    const review = await Review.findById(id)
      .populate("user", "name")
      .populate("product", "name image");

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    return res.status(200).json({
      success: true,
      review,
    });
  } catch (error) {
    console.error(
      "GET REVIEW ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message || "Failed to get review",
    });
  }
};

// =====================================================
// UPDATE REVIEW
// =====================================================

const updateReview = async (req, res) => {
  try {
    const userId = req.user._id;

    const { id } = req.params;

    const { rating, comment } = req.body;

    // ---------------------------------------------
    // Find review
    // ---------------------------------------------

    const review = await Review.findById(id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    // ---------------------------------------------
    // Check ownership
    // ---------------------------------------------

    if (review.user.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message:
          "You are not allowed to update this review",
      });
    }

    // ---------------------------------------------
    // Validate rating
    // ---------------------------------------------

    if (
      rating !== undefined &&
      (rating < 1 || rating > 5)
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    // ---------------------------------------------
    // Update
    // ---------------------------------------------

    if (rating !== undefined) {
      review.rating = rating;
    }

    if (comment !== undefined) {
      if (comment.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: "Comment cannot be empty",
        });
      }

      review.comment = comment.trim();
    }

    await review.save();

    // ---------------------------------------------
    // Recalculate product rating
    // ---------------------------------------------

    const reviews = await Review.find({
      product: review.product,
    });

    const numReviews = reviews.length;

    const averageRating =
      reviews.reduce(
        (sum, item) => sum + item.rating,
        0
      ) / numReviews;

    await Product.findByIdAndUpdate(
      review.product,
      {
        rating: Number(averageRating.toFixed(1)),
        numReviews,
      }
    );

    await review.populate("user", "name email");

    return res.status(200).json({
      success: true,
      message: "Review updated successfully",
      review,
    });
  } catch (error) {
    console.error(
      "UPDATE REVIEW ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message || "Failed to update review",
    });
  }
};

// =====================================================
// DELETE REVIEW
// =====================================================

const deleteReview = async (req, res) => {
  try {
    const userId = req.user._id;

    const { id } = req.params;

    // ---------------------------------------------
    // Find review
    // ---------------------------------------------

    const review = await Review.findById(id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    // ---------------------------------------------
    // Check ownership
    // ---------------------------------------------

    if (review.user.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message:
          "You are not allowed to delete this review",
      });
    }

    const productId = review.product;

    // ---------------------------------------------
    // Delete review
    // ---------------------------------------------

    await Review.findByIdAndDelete(id);

    // ---------------------------------------------
    // Recalculate rating
    // ---------------------------------------------

    const reviews = await Review.find({
      product: productId,
    });

    const numReviews = reviews.length;

    let averageRating = 0;

    if (numReviews > 0) {
      averageRating =
        reviews.reduce(
          (sum, item) => sum + item.rating,
          0
        ) / numReviews;
    }

    await Product.findByIdAndUpdate(
      productId,
      {
        rating: Number(averageRating.toFixed(1)),
        numReviews,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error(
      "DELETE REVIEW ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message || "Failed to delete review",
    });
  }
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  createReview,
  getProductReviews,
  getReviewById,
  updateReview,
  deleteReview,
};