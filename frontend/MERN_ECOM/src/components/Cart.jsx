import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Cart.css";

function Cart() {
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================
  // GET TOKEN
  // =====================================

  const getToken = () => {
    return localStorage.getItem("token");
  };

  // =====================================
  // LOAD CART FROM DATABASE
  // =====================================

  const fetchCart = async () => {
    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "http://localhost:5000/api/cart",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setCart(response.data.items || []);

    } catch (error) {
      console.error("Error loading cart:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      setError(
        error.response?.data?.message ||
          "Unable to load cart"
      );

    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // LOAD CART WHEN PAGE OPENS
  // =====================================

  useEffect(() => {
    fetchCart();
  }, []);

  // =====================================
  // UPDATE QUANTITY
  // =====================================

  const updateQuantity = async (
    productId,
    quantity
  ) => {
    if (quantity < 1) {
      return;
    }

    const token = getToken();

    try {
      const response = await axios.put(
        "http://localhost:5000/api/cart",
        {
          productId,
          quantity,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setCart(response.data.items || []);

    } catch (error) {
      console.error(
        "Error updating quantity:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Unable to update quantity"
      );
    }
  };

  // =====================================
  // DECREASE QUANTITY
  // =====================================

  const decreaseQuantity = (item) => {
    const productId = item.product._id;

    updateQuantity(
      productId,
      item.quantity - 1
    );
  };

  // =====================================
  // INCREASE QUANTITY
  // =====================================

  const increaseQuantity = (item) => {
    const productId = item.product._id;

    // Don't exceed available stock
    if (
      item.quantity >= item.product.stock
    ) {
      return;
    }

    updateQuantity(
      productId,
      item.quantity + 1
    );
  };

  // =====================================
  // REMOVE ITEM
  // =====================================

  const removeItem = async (productId) => {
    const token = getToken();

    try {
      const response = await axios.delete(
        `http://localhost:5000/api/cart/${productId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setCart(response.data.items || []);

    } catch (error) {
      console.error(
        "Error removing item:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Unable to remove item"
      );
    }
  };

  // =====================================
  // CLEAR CART
  // =====================================

  const clearCart = async () => {
    const token = getToken();

    try {
      await axios.delete(
        "http://localhost:5000/api/cart",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setCart([]);

    } catch (error) {
      console.error(
        "Error clearing cart:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Unable to clear cart"
      );
    }
  };

  // =====================================
  // TOTAL ITEMS
  // =====================================

  const totalItems = cart.reduce(
    (total, item) =>
      total + item.quantity,
    0
  );

  // =====================================
  // SUBTOTAL
  // =====================================

  const subtotal = cart.reduce(
    (total, item) =>
      total +
      item.product.price *
        item.quantity,
    0
  );

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div className="cart-page">
        <div className="cart-empty">
          <h2>Loading cart...</h2>
        </div>
      </div>
    );
  }

  // =====================================
  // ERROR
  // =====================================

  if (error) {
    return (
      <div className="cart-page">
        <div className="cart-empty">
          <h2 className="text-danger">
            {error}
          </h2>

          <button
            className="btn btn-primary mt-3"
            onClick={fetchCart}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // =====================================
  // EMPTY CART
  // =====================================

  if (cart.length === 0) {
    return (
      <div className="cart-page">

        <div className="cart-empty">

          <div className="empty-cart-icon">
            🛒
          </div>

          <h1>
            Your Cart is Empty
          </h1>

          <p>
            Looks like you haven't added
            anything to your cart yet.
          </p>

          <Link
            to="/products"
            className="continue-shopping"
          >
            Continue Shopping
          </Link>

        </div>

      </div>
    );
  }

  // =====================================
  // CART PAGE
  // =====================================

  return (
    <div className="cart-page">

      <div className="cart-container">

        {/* =================================
            HEADER
        ================================= */}

        <div className="cart-header">

          <div>

            <h1>
              Shopping Cart
            </h1>

            <p>
              {totalItems}{" "}
              {totalItems === 1
                ? "item"
                : "items"}{" "}
              in your cart
            </p>

          </div>

          <button
            className="clear-cart"
            onClick={clearCart}
          >
            Clear Cart
          </button>

        </div>


        {/* =================================
            CART CONTENT
        ================================= */}

        <div className="cart-layout">

          {/* =================================
              PRODUCTS
          ================================= */}

          <div className="cart-items">

            {cart.map((item) => {

              const product =
                item.product;

              const productId =
                product._id;

              const itemTotal =
                product.price *
                item.quantity;

              return (
                <div
                  className="cart-item"
                  key={productId}
                >

                  {/* IMAGE */}

                  <Link
                    to={`/products/${productId}`}
                    className="cart-item-image"
                  >

                    <img
                      src={product.image}
                      alt={product.name}
                    />

                  </Link>


                  {/* DETAILS */}

                  <div className="cart-item-details">

                    <Link
                      to={`/products/${productId}`}
                      className="cart-item-name"
                    >
                      {product.name}
                    </Link>

                    <p className="cart-item-price">
                      ₹
                      {product.price.toLocaleString(
                        "en-IN"
                      )}
                    </p>


                    {/* QUANTITY */}

                    <div className="cart-quantity">

                      <button
                        type="button"
                        onClick={() =>
                          decreaseQuantity(
                            item
                          )
                        }
                        disabled={
                          item.quantity <= 1
                        }
                      >
                        −
                      </button>

                      <span>
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          increaseQuantity(
                            item
                          )
                        }
                        disabled={
                          item.quantity >=
                          product.stock
                        }
                      >
                        +
                      </button>

                    </div>

                  </div>


                  {/* ITEM TOTAL */}

                  <div className="cart-item-total">

                    <strong>
                      ₹
                      {itemTotal.toLocaleString(
                        "en-IN"
                      )}
                    </strong>

                    <button
                      className="remove-item"
                      onClick={() =>
                        removeItem(
                          productId
                        )
                      }
                    >
                      Remove
                    </button>

                  </div>

                </div>
              );
            })}

          </div>


          {/* =================================
              SUMMARY
          ================================= */}

          <div className="cart-summary">

            <h2>
              Order Summary
            </h2>


            <div className="summary-row">

              <span>
                Items
              </span>

              <span>
                {totalItems}
              </span>

            </div>


            <div className="summary-row">

              <span>
                Subtotal
              </span>

              <span>
                ₹
                {subtotal.toLocaleString(
                  "en-IN"
                )}
              </span>

            </div>


            <div className="summary-row">

              <span>
                Shipping
              </span>

              <span className="free">
                FREE
              </span>

            </div>


            <hr />


            <div className="summary-total">

              <span>
                Total
              </span>

              <strong>
                ₹
                {subtotal.toLocaleString(
                  "en-IN"
                )}
              </strong>

            </div>


            {/* CHECKOUT */}

            <button
              className="checkout-button"
              onClick={() =>
                navigate("/checkout",{state: {
        products: cart,
        discount: 0,
      },})
              }
            >
              Proceed to Checkout →
            </button>


            <Link
              to="/products"
              className="continue-shopping-link"
            >
              ← Continue Shopping
            </Link>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Cart;