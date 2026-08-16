import React, { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/ProductDetails.css";

const API_URL = "http://localhost:5000/api";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  // ==========================================
  // PRODUCT
  // ==========================================

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // QUANTITY
  // ==========================================

  const [quantity, setQuantity] = useState(1);

  // ==========================================
  // REVIEWS
  // ==========================================

  const [reviews, setReviews] = useState([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const [reviewLoading, setReviewLoading] = useState(true);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  // ==========================================
  // EDIT REVIEW
  // ==========================================

  const [editingReviewId, setEditingReviewId] =
    useState(null);

  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");

  const [editSubmitting, setEditSubmitting] =
    useState(false);

  // ==========================================
  // TOKEN
  // ==========================================

  const getToken = () => {
    return localStorage.getItem("token");
  };

  // ==========================================
  // CURRENT USER
  // ==========================================

  const getCurrentUser = () => {
    try {
      return JSON.parse(
        localStorage.getItem("user")
      );
    } catch {
      return null;
    }
  };

  // ==========================================
  // DECREASE QUANTITY
  // ==========================================

  const decreaseQuantity = () => {
    setQuantity((prev) =>
      Math.max(1, prev - 1)
    );
  };

  // ==========================================
  // INCREASE QUANTITY
  // ==========================================

  const increaseQuantity = () => {
    if (!product) return;

    setQuantity((prev) =>
      Math.min(product.stock, prev + 1)
    );
  };

  // ==========================================
  // ADD TO CART
  // ==========================================

  const handleAddToCart = async () => {
    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      await axios.post(
        `${API_URL}/cart`,
        {
          productId: product._id,
          quantity,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Product added to cart!");
    } catch (error) {
      console.error(
        "ADD TO CART ERROR:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Unable to add product to cart"
      );
    }
  };

  // ==========================================
  // BUY NOW
  // ==========================================

  const handleBuyNow = async () => {
    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    if (!product || product.stock <= 0) {
      return;
    }

    // Product structure expected by Checkout
    const buyNowItem = {
      product: product,
      quantity: quantity,
    };

    navigate("/checkout", {
      state: {
        products: [buyNowItem],
        discount: 0,
      },
    });
  };

  // ==========================================
  // FETCH PRODUCT
  // ==========================================

  const fetchProduct = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/products/${id}`
      );

      setProduct(response.data);
    } catch (error) {
      console.error(
        "Error fetching product:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Unable to load product"
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // FETCH REVIEWS
  // ==========================================

  const fetchReviews = async () => {
    try {
      setReviewLoading(true);

      const response = await axios.get(
        `${API_URL}/reviews/product/${id}`
      );

      setReviews(
        response.data.reviews || []
      );
    } catch (error) {
      console.error(
        "Error fetching reviews:",
        error
      );

      setReviews([]);
    } finally {
      setReviewLoading(false);
    }
  };

  // ==========================================
  // SUBMIT NEW REVIEW
  // ==========================================

  const handleSubmitReview = async (e) => {
    e.preventDefault();

    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    if (!reviewComment.trim()) {
      alert("Please write a review");
      return;
    }

    try {
      setReviewSubmitting(true);

      await axios.post(
        `${API_URL}/reviews`,
        {
          productId: id,
          rating: reviewRating,
          comment: reviewComment.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Review added successfully!");

      setReviewRating(5);
      setReviewComment("");

      // Refresh reviews
      await fetchReviews();

      // Refresh product rating
      await fetchProduct();
    } catch (error) {
      console.error(
        "SUBMIT REVIEW ERROR:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Unable to submit review"
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  // ==========================================
  // START EDIT REVIEW
  // ==========================================

  const handleEditReview = (review) => {
    setEditingReviewId(review._id);
    setEditRating(review.rating);
    setEditComment(review.comment);

    // Scroll to review
    setTimeout(() => {
      document
        .getElementById(
          `review-${review._id}`
        )
        ?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
    }, 100);
  };

  // ==========================================
  // CANCEL EDIT
  // ==========================================

  const handleCancelEdit = () => {
    setEditingReviewId(null);
    setEditRating(5);
    setEditComment("");
  };

  // ==========================================
  // UPDATE REVIEW
  // ==========================================

  const handleUpdateReview = async (
    reviewId
  ) => {
    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    if (!editComment.trim()) {
      alert("Review comment cannot be empty");
      return;
    }

    try {
      setEditSubmitting(true);

      await axios.put(
        `${API_URL}/reviews/${reviewId}`,
        {
          rating: editRating,
          comment: editComment.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Review updated successfully!");

      setEditingReviewId(null);
      setEditRating(5);
      setEditComment("");

      // Refresh reviews
      await fetchReviews();

      // Refresh product rating
      await fetchProduct();
    } catch (error) {
      console.error(
        "UPDATE REVIEW ERROR:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Unable to update review"
      );
    } finally {
      setEditSubmitting(false);
    }
  };

  // ==========================================
  // DELETE REVIEW
  // ==========================================

  const handleDeleteReview = async (
    reviewId
  ) => {
    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await axios.delete(
        `${API_URL}/reviews/${reviewId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Review deleted successfully!");

      // If editing this review, cancel edit
      if (editingReviewId === reviewId) {
        handleCancelEdit();
      }

      // Refresh reviews
      await fetchReviews();

      // Refresh product rating
      await fetchProduct();
    } catch (error) {
      console.error(
        "DELETE REVIEW ERROR:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Unable to delete review"
      );
    }
  };

  // ==========================================
  // CHECK IF REVIEW BELONGS TO CURRENT USER
  // ==========================================

  const isMyReview = (review) => {
    const currentUser = getCurrentUser();

    if (!currentUser || !review.user) {
      return false;
    }

    const currentUserId =
      currentUser._id ||
      currentUser.id;

    const reviewUserId =
      review.user._id ||
      review.user.id;

    return (
      currentUserId &&
      reviewUserId &&
      currentUserId.toString() ===
        reviewUserId.toString()
    );
  };

  // ==========================================
  // LOAD DATA
  // ==========================================

  useEffect(() => {
    fetchProduct();
    fetchReviews();
  }, [id]);

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <h3>Loading product...</h3>
      </div>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (error) {
    return (
      <div className="container py-5 text-center">
        <h3 className="text-danger">
          {error}
        </h3>

        <Link
          to="/"
          className="btn btn-primary mt-3"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  // ==========================================
  // PRODUCT NOT FOUND
  // ==========================================

  if (!product) {
    return (
      <div className="container py-5 text-center">
        <h3>Product not found</h3>
      </div>
    );
  }

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <>
      {/* ==========================================
          PRODUCT SECTION
      ========================================== */}

      <div className="container py-5">

        <Link
          to="/products"
          className="btn btn-outline-secondary mb-4"
        >
          ← Back to Shop
        </Link>

        <div className="row g-5">

          {/* IMAGE */}

          <div className="col-md-6">

            <div className="product-details-image-container">

              <img
                src={product.image}
                alt={product.name}
                className="product-details-image"
              />

            </div>

          </div>

          {/* INFORMATION */}

          <div className="col-md-6">

            <span className="badge bg-secondary mb-3">
              {product.category}
            </span>

            <h1 className="display-5 fw-bold">
              {product.name}
            </h1>

            {/* PRODUCT RATING */}

            <div className="d-flex align-items-center gap-2 mt-2">

              <span className="text-warning fs-5">

                {"★".repeat(
                  Math.round(
                    product.rating || 0
                  )
                )}

                {"☆".repeat(
                  5 -
                    Math.round(
                      product.rating || 0
                    )
                )}

              </span>

              <span className="fw-semibold">
                {product.rating
                  ? Number(
                      product.rating
                    ).toFixed(1)
                  : "0.0"}
              </span>

              <span className="text-muted">
                ({product.numReviews || 0})
              </span>

            </div>

            <h2 className="text-primary fw-bold mt-3">
              ₹
              {Number(
                product.price
              ).toLocaleString("en-IN")}
            </h2>

            <hr />

            <h5>Description</h5>

            <p className="text-muted">
              {product.description}
            </p>

            {/* STOCK */}

            {product.stock > 0 ? (
              <p className="text-success fw-semibold">
                ✓ In Stock (
                {product.stock} available)
              </p>
            ) : (
              <p className="text-danger fw-semibold">
                ✕ Out of Stock
              </p>
            )}

            {/* QUANTITY */}

            {product.stock > 0 && (
              <div className="mt-4">

                <label
                  htmlFor="quantity"
                  className="form-label fw-semibold"
                >
                  Quantity
                </label>

                <div
                  className="input-group"
                  style={{
                    width: "160px",
                  }}
                >

                  <button
                    className="btn btn-outline-secondary"
                    type="button"
                    onClick={
                      decreaseQuantity
                    }
                    disabled={
                      quantity <= 1
                    }
                  >
                    −
                  </button>

                  <input
                    type="text"
                    className="form-control text-center"
                    value={quantity}
                    readOnly
                  />

                  <button
                    className="btn btn-outline-secondary"
                    type="button"
                    onClick={
                      increaseQuantity
                    }
                    disabled={
                      quantity >=
                      product.stock
                    }
                  >
                    +
                  </button>

                </div>

              </div>
            )}

            {/* BUTTONS */}

            <div className="d-flex gap-3 mt-4">

              <button
                className="btn btn-primary btn-lg"
                disabled={
                  product.stock === 0
                }
                onClick={
                  handleAddToCart
                }
              >
                🛒 Add to Cart
              </button>

              <button
                className="btn btn-outline-primary btn-lg"
                disabled={
                  product.stock === 0
                }
                onClick={handleBuyNow}
              >
                Buy Now
              </button>

            </div>

          </div>
        </div>
      </div>

      {/* ==========================================
          REVIEWS
      ========================================== */}

      <div className="container pb-5">

        <hr className="my-5" />

        <div className="reviews-section">

          {/* ======================================
              REVIEW HEADER
          ====================================== */}

          <div className="mb-4">

            <h2 className="fw-bold">
              Customer Reviews
            </h2>

            <div className="d-flex align-items-center gap-2 mt-2">

              <span className="text-warning fs-4">

                {"★".repeat(
                  Math.round(
                    product.rating || 0
                  )
                )}

                {"☆".repeat(
                  5 -
                    Math.round(
                      product.rating || 0
                    )
                )}

              </span>

              <span className="fw-semibold">
                {product.rating
                  ? Number(
                      product.rating
                    ).toFixed(1)
                  : "0.0"}
              </span>

              <span className="text-muted">
                ({product.numReviews || 0} reviews)
              </span>

            </div>

          </div>

          {/* ======================================
              WRITE REVIEW
          ====================================== */}

          {getToken() ? (

            <div className="card shadow-sm mb-5">

              <div className="card-body">

                <h4 className="fw-bold mb-4">
                  Write a Review
                </h4>

                <form
                  onSubmit={
                    handleSubmitReview
                  }
                >

                  {/* RATING */}

                  <div className="mb-3">

                    <label className="form-label fw-semibold">
                      Your Rating
                    </label>

                    <div className="d-flex gap-1">

                      {[1, 2, 3, 4, 5].map(
                        (star) => (

                          <button
                            key={star}
                            type="button"
                            className="btn p-0 fs-3"
                            onClick={() =>
                              setReviewRating(
                                star
                              )
                            }
                            style={{
                              color:
                                star <=
                                reviewRating
                                  ? "#ffc107"
                                  : "#ccc",
                            }}
                          >
                            ★
                          </button>

                        )
                      )}

                    </div>

                  </div>

                  {/* COMMENT */}

                  <div className="mb-3">

                    <label
                      htmlFor="reviewComment"
                      className="form-label fw-semibold"
                    >
                      Your Review
                    </label>

                    <textarea
                      id="reviewComment"
                      className="form-control"
                      rows="4"
                      placeholder="Share your experience with this product..."
                      value={
                        reviewComment
                      }
                      onChange={(e) =>
                        setReviewComment(
                          e.target.value
                        )
                      }
                    />

                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={
                      reviewSubmitting
                    }
                  >
                    {reviewSubmitting
                      ? "Submitting..."
                      : "Submit Review"}
                  </button>

                </form>

              </div>

            </div>

          ) : (

            <div className="card shadow-sm mb-5">

              <div className="card-body text-center">

                <h5 className="fw-semibold">
                  Have you used this product?
                </h5>

                <p className="text-muted">
                  Login to write a review.
                </p>

                <button
                  className="btn btn-primary"
                  onClick={() =>
                    navigate("/login")
                  }
                >
                  Login to Review
                </button>

              </div>

            </div>

          )}

          {/* ======================================
              REVIEWS LIST
          ====================================== */}

          <div>

            <h4 className="fw-bold mb-4">
              Reviews
            </h4>

            {reviewLoading ? (

              <div className="text-center py-4">

                <p className="text-muted">
                  Loading reviews...
                </p>

              </div>

            ) : reviews.length === 0 ? (

              <div className="text-center py-5">

                <h5>
                  No reviews yet
                </h5>

                <p className="text-muted">
                  Be the first to review
                  this product!
                </p>

              </div>

            ) : (

              <div className="reviews-list">

                {reviews.map(
                  (review) => {

                    const mine =
                      isMyReview(
                        review
                      );

                    const editing =
                      editingReviewId ===
                      review._id;

                    return (
                      <div
                        key={review._id}
                        id={`review-${review._id}`}
                        className="card mb-3 shadow-sm"
                      >

                        <div className="card-body">

                          {/* =========================
                              REVIEW HEADER
                          ========================= */}

                          <div className="d-flex justify-content-between align-items-start">

                            <div>

                              <h6 className="fw-bold mb-1">

                                {review.user
                                  ?.name ||
                                  "Anonymous"}

                                {mine && (
                                  <span className="badge bg-primary ms-2">
                                    You
                                  </span>
                                )}

                              </h6>

                              {/* STARS */}

                              {!editing ? (

                                <div className="text-warning">

                                  {"★".repeat(
                                    review.rating
                                  )}

                                  <span className="text-muted">

                                    {"★".repeat(
                                      5 -
                                        review.rating
                                    )}

                                  </span>

                                </div>

                              ) : (

                                <div className="d-flex gap-1">

                                  {[1, 2, 3, 4, 5].map(
                                    (star) => (

                                      <button
                                        key={star}
                                        type="button"
                                        className="btn p-0 fs-4"
                                        onClick={() =>
                                          setEditRating(
                                            star
                                          )
                                        }
                                        style={{
                                          color:
                                            star <=
                                            editRating
                                              ? "#ffc107"
                                              : "#ccc",
                                        }}
                                      >
                                        ★
                                      </button>

                                    )
                                  )}

                                </div>

                              )}

                            </div>

                            <small className="text-muted">

                              {new Date(
                                review.createdAt
                              ).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                }
                              )}

                            </small>

                          </div>

                          {/* =========================
                              NORMAL COMMENT
                          ========================= */}

                          {!editing && (

                            <p className="mt-3 mb-0">
                              {review.comment}
                            </p>

                          )}

                          {/* =========================
                              EDIT FORM
                          ========================= */}

                          {editing && (

                            <div className="mt-3">

                              <textarea
                                className="form-control mb-3"
                                rows="4"
                                value={
                                  editComment
                                }
                                onChange={(e) =>
                                  setEditComment(
                                    e.target.value
                                  )
                                }
                              />

                              <div className="d-flex gap-2">

                                <button
                                  type="button"
                                  className="btn btn-primary"
                                  disabled={
                                    editSubmitting
                                  }
                                  onClick={() =>
                                    handleUpdateReview(
                                      review._id
                                    )
                                  }
                                >
                                  {editSubmitting
                                    ? "Saving..."
                                    : "Save Changes"}
                                </button>

                                <button
                                  type="button"
                                  className="btn btn-outline-secondary"
                                  onClick={
                                    handleCancelEdit
                                  }
                                >
                                  Cancel
                                </button>

                              </div>

                            </div>

                          )}

                          {/* =========================
                              EDIT / DELETE
                          ========================= */}

                          {mine && !editing && (

                            <div className="mt-3 d-flex gap-2">

                              <button
                                type="button"
                                className="btn btn-sm btn-outline-primary"
                                onClick={() =>
                                  handleEditReview(
                                    review
                                  )
                                }
                              >
                                ✏️ Edit
                              </button>

                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                onClick={() =>
                                  handleDeleteReview(
                                    review._id
                                  )
                                }
                              >
                                🗑️ Delete
                              </button>

                            </div>

                          )}

                        </div>

                      </div>
                    );
                  }
                )}

              </div>

            )}

          </div>

        </div>

      </div>
    </>
  );
}

export default ProductDetails;