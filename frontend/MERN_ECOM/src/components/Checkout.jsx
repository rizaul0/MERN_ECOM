import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Checkout.css";


function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();

  // Cart data passed from Cart page
  const cartData = location.state;

  const [products, setProducts] = useState(
    cartData?.products || []
  );
  const [User, setUser] = useState(null);

  const [discount, setDiscount] = useState(
    cartData?.discount || 0
  );

  const [paymentMethod, setPaymentMethod] =
    useState("Razorpay");

  const [loading, setLoading] = useState(false);

  // Customer details
  const [shippingAddress, setShippingAddress] =
    useState({
     fullName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
    });

  // =====================================================
  // CHECK LOGIN
  // =====================================================

useEffect(() => {
  const fetchUser = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const response = await axios.get(
        "http://localhost:5000/api/auth/profile",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const userData = response.data;

      setUser(userData);

      setShippingAddress({
        fullName:
          userData.address?.fullName ||
          userData.name ||
          "",

        phone: userData.phone || "",

        address:
          userData.address?.address || "",

        city:
          userData.address?.city || "",

        state:
          userData.address?.state || "",

        postalCode:
          userData.address?.postalCode || "",

        country:
          userData.address?.country ||
          "India",
      });
    } catch (error) {
      console.error(
        "FETCH USER ERROR:",
        error
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login");
      }
    }
  };

  fetchUser();
}, [navigate]);

  // =====================================================
  // GET DISCOUNT / TOTAL
  // =====================================================

  const subtotal = products.reduce(
    (total, item) => {
      const price =
        Number(item.price) ||
        Number(item.product?.price) ||
        0;

      const quantity =
        Number(item.qty) ||
        Number(item.quantity) ||
        1;

      return total + price * quantity;
    },
    0
  );

  const finalTotal = Math.max(
    0,
    subtotal - Number(discount || 0)
  );

  // =====================================================
  // HANDLE ADDRESS CHANGE
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setShippingAddress((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================================
  // VALIDATE FORM
  // =====================================================

  const validateForm = () => {
    const {
      fullName,
      phone,
      address,
      city,
      state,
      postalCode,
    } = shippingAddress;

    if (!fullName.trim()) {
      alert("Please enter your full name");
      return false;
    }

    if (!phone.trim()) {
      alert("Please enter your phone number");
      return false;
    }

    if (!address.trim()) {
      alert("Please enter your address");
      return false;
    }

    if (!city.trim()) {
      alert("Please enter your city");
      return false;
    }

    if (!state.trim()) {
      alert("Please enter your state");
      return false;
    }

    if (!postalCode.trim()) {
      alert("Please enter your PIN code");
      return false;
    }

    return true;
  };
// =====================================================
// CLEAR CART AFTER SUCCESSFUL ORDER
// =====================================================

const clearCartAfterOrder = async () => {
  const token = localStorage.getItem("token");

  if (!token) {
    return;
  }

  try {
    await axios.delete(
      "http://localhost:5000/api/cart",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log("CART CLEARED SUCCESSFULLY");

  } catch (error) {
    console.error(
      "CLEAR CART ERROR:",
      error.response?.data || error.message
    );

    // Don't stop the successful order if cart
    // clearing happens to fail.
  }
};
  // =====================================================
  // CREATE ORDER
  // =====================================================

  const handlePlaceOrder = async () => {
    if (!validateForm()) {
      return;
    }

    if (!products.length) {
      alert("Your cart is empty");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);

      // Convert cart items into the format expected
      // by paymentController
      const orderProducts = products.map((item) => ({
        productId:
          item.productId ||
          item.product?._id ||
          item._id,

        qty:
          Number(item.qty) ||
          Number(item.quantity) ||
          1,
      }));

      const response = await axios.post(
        "http://localhost:5000/api/payments/order",
        {
          products: orderProducts,

          shippingAddress,

          paymentMethod,

          // Currently displayed only.
          // Backend should later calculate/validate
          // the coupon discount itself.
          discount,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = response.data;

      // =================================================
      // COD
      // =================================================

      if (paymentMethod === "COD") {

  console.log("COD ORDER CREATED:", data);

  // Clear MongoDB cart
  await clearCartAfterOrder();

  alert("Order placed successfully!");

  navigate(`/orders/${data.orderId}`, {
    replace: true,
    state: {
      orderId: data.orderId,
      paymentMethod: "COD",
      invoiceSent: data.invoiceSent,
    },
  });

  return;
}

      // =================================================
      // RAZORPAY
      // =================================================

      const options = {
  key: data.key,

  amount: data.amount,

  currency: data.currency,

  name: "MERN E-Commerce",

  description: "Order Payment",

  order_id: data.razorpayOrderId,

  handler: async function (paymentResponse) {
  console.log("1. RAZORPAY SUCCESS:", paymentResponse);

  try {
    const verifyResponse = await axios.post(
      "http://localhost:5000/api/payments/verify",
      {
        razorpay_order_id:
          paymentResponse.razorpay_order_id,

        razorpay_payment_id:
          paymentResponse.razorpay_payment_id,

        razorpay_signature:
          paymentResponse.razorpay_signature,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log(
      "2. VERIFY RESPONSE:",
      verifyResponse.data
    );

    if (verifyResponse.data.success) {

  console.log(
    "PAYMENT VERIFIED SUCCESSFULLY"
  );

  console.log(
    "CLEARING CART..."
  );

  // Clear MongoDB cart ONLY after
  // Razorpay payment is verified
  await clearCartAfterOrder();

  console.log(
    "NAVIGATING TO SUCCESS PAGE"
  );

  navigate(
    `/orders/${verifyResponse.data.orderId}`,
    {
      replace: true,

      state: {
        orderId:
          verifyResponse.data.orderId,

        paymentMethod: "Razorpay",

        invoiceSent:
          verifyResponse.data.invoiceSent,
      },
    }
  );
}

  } catch (error) {

    console.error(
      "PAYMENT VERIFICATION ERROR:",
      error
    );

    console.error(
      "SERVER RESPONSE:",
      error.response?.data
    );
  }
},

  modal: {
    ondismiss: function () {
      console.log(
        "Razorpay checkout closed"
      );
    },
  },

  prefill: {
    name: shippingAddress.fullName,
    contact: shippingAddress.phone,
  },

  theme: {
    color: "#0d6efd",
  },
};

      // Check Razorpay SDK
      if (!window.Razorpay) {
        alert(
          "Razorpay is not loaded. Please refresh the page."
        );
        return;
      }

      const razorpay = new window.Razorpay(
        options
      );

      razorpay.open();
    } catch (error) {
      console.error(
        "PLACE ORDER ERROR:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Unable to place order"
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // EMPTY CART
  // =====================================================

  if (!products.length) {
    return (
      <div className="container py-5 text-center">

        <h2>Your cart is empty</h2>

        <p className="text-muted">
          Add some products before checking out.
        </p>

        <button
          className="btn btn-primary"
          onClick={() => navigate("/products")}
        >
          Continue Shopping
        </button>

      </div>
    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="checkout-page container py-5">

      {/* ============================================
          HEADER
      ============================================ */}

      <div className="mb-5">

        <h1 className="fw-bold">
          Checkout
        </h1>

        <p className="text-muted">
          Review your order and complete your purchase.
        </p>

      </div>


      <div className="row g-4">

        {/* ============================================
            LEFT SIDE
        ============================================ */}

        <div className="col-lg-7">

          {/* ==========================================
              SHIPPING DETAILS
          ========================================== */}

          <div className="checkout-card mb-4">

            <h4 className="fw-bold mb-4">
              Delivery Details
            </h4>

            <div className="row g-3">

              {/* Full Name */}

              <div className="col-md-6">

                <label className="form-label">
                  Full Name
                </label>

                <input
                  type="text"
                  className="form-control"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={
                    shippingAddress.fullName
                  }
                  onChange={handleChange}
                />

              </div>


              {/* Phone */}

              <div className="col-md-6">

                <label className="form-label">
                  Phone Number
                </label>

                <input
                  type="tel"
                  className="form-control"
                  name="phone"
                  placeholder="Enter phone number"
                  value={
                    shippingAddress.phone
                  }
                  onChange={handleChange}
                />

              </div>


              {/* Address */}

              <div className="col-12">

                <label className="form-label">
                  Address
                </label>

                <textarea
                  className="form-control"
                  name="address"
                  rows="3"
                  placeholder="House number, street, locality..."
                  value={
                    shippingAddress.address
                  }
                  onChange={handleChange}
                />

              </div>


              {/* City */}

              <div className="col-md-4">

                <label className="form-label">
                  City
                </label>

                <input
                  type="text"
                  className="form-control"
                  name="city"
                  placeholder="City"
                  value={
                    shippingAddress.city
                  }
                  onChange={handleChange}
                />

              </div>


              {/* State */}

              <div className="col-md-4">

                <label className="form-label">
                  State
                </label>

                <input
                  type="text"
                  className="form-control"
                  name="state"
                  placeholder="State"
                  value={
                    shippingAddress.state
                  }
                  onChange={handleChange}
                />

              </div>


              {/* PIN */}

              <div className="col-md-4">

                <label className="form-label">
                  PIN Code
                </label>

                <input
                  type="text"
                  className="form-control"
                  name="postalCode"
                  placeholder="PIN"
                  value={
                    shippingAddress.postalCode
                  }
                  onChange={handleChange}
                />

              </div>


              {/* Country */}

              <div className="col-12">

                <label className="form-label">
                  Country
                </label>

                <input
                  type="text"
                  className="form-control"
                  name="country"
                  value={
                    shippingAddress.country
                  }
                  onChange={handleChange}
                />

              </div>

            </div>

          </div>


          {/* ==========================================
              PAYMENT METHOD
          ========================================== */}

          <div className="checkout-card">

            <h4 className="fw-bold mb-4">
              Payment Method
            </h4>


            {/* Razorpay */}

            <label
              className={`payment-option ${
                paymentMethod === "Razorpay"
                  ? "selected"
                  : ""
              }`}
            >

              <input
                type="radio"
                name="paymentMethod"
                value="Razorpay"
                checked={
                  paymentMethod ===
                  "Razorpay"
                }
                onChange={(e) =>
                  setPaymentMethod(
                    e.target.value
                  )
                }
              />

              <div>

                <strong>
                  Razorpay
                </strong>

                <p className="text-muted mb-0">
                  UPI, Cards, Net Banking and
                  other online payments
                </p>

              </div>

            </label>


            {/* COD */}

            <label
              className={`payment-option ${
                paymentMethod === "COD"
                  ? "selected"
                  : ""
              }`}
            >

              <input
                type="radio"
                name="paymentMethod"
                value="COD"
                checked={
                  paymentMethod === "COD"
                }
                onChange={(e) =>
                  setPaymentMethod(
                    e.target.value
                  )
                }
              />

              <div>

                <strong>
                  Cash on Delivery
                </strong>

                <p className="text-muted mb-0">
                  Pay when your order arrives
                </p>

              </div>

            </label>

          </div>

        </div>


        {/* ============================================
            RIGHT SIDE - ORDER SUMMARY
        ============================================ */}

        <div className="col-lg-5">

          <div className="checkout-card order-summary">

            <h4 className="fw-bold mb-4">
              Order Summary
            </h4>


            {/* PRODUCTS */}

            <div className="checkout-products">

              {products.map(
                (item, index) => {

                  const product =
                    item.product || item;

                  const price =
                    Number(
                      item.price ||
                        product.price
                    );

                  const quantity =
                    Number(
                      item.qty ||
                        item.quantity ||
                        1
                    );

                  return (
                    <div
                      className="checkout-product"
                      key={
                        item._id ||
                        product._id ||
                        index
                      }
                    >

                      <img
                        src={
                          product.image
                        }
                        alt={
                          product.name
                        }
                        className="checkout-product-image"
                      />

                      <div className="flex-grow-1">

                        <h6 className="fw-semibold mb-1">
                          {product.name}
                        </h6>

                        <small className="text-muted">
                          ₹
                          {price.toLocaleString(
                            "en-IN"
                          )}{" "}
                          × {quantity}
                        </small>

                      </div>

                      <strong>
                        ₹
                        {(
                          price *
                          quantity
                        ).toLocaleString(
                          "en-IN"
                        )}
                      </strong>

                    </div>
                  );
                }
              )}

            </div>


            <hr />


            {/* SUBTOTAL */}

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


            {/* DISCOUNT */}

            {discount > 0 && (

              <div className="summary-row discount-row">

                <span>
                  Discount
                </span>

                <span>
                  -₹
                  {Number(
                    discount
                  ).toLocaleString(
                    "en-IN"
                  )}
                </span>

              </div>

            )}


            <hr />


            {/* TOTAL */}

            <div className="summary-total">

              <span>
                Total
              </span>

              <span>
                ₹
                {finalTotal.toLocaleString(
                  "en-IN"
                )}
              </span>

            </div>


            {/* PLACE ORDER */}

            <button
              className="btn btn-primary btn-lg w-100 mt-4"
              onClick={handlePlaceOrder}
              disabled={loading}
            >

              {loading
                ? "Processing..."
                : paymentMethod ===
                  "Razorpay"
                ? "Pay with Razorpay"
                : "Place COD Order"}

            </button>


            <p className="text-muted text-center small mt-3 mb-0">
              By placing your order, you agree
              to our terms and conditions.
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Checkout;