import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function MyOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await axios.get(
          "http://localhost:5000/api/orders/myorders",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setOrders(response.data.orders || response.data || []);
      } catch (error) {
        console.error("FETCH ORDERS ERROR:", error);

        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }

        setError(
          error.response?.data?.message ||
            "Unable to load your orders"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [navigate]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <h3>Loading your orders...</h3>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5 text-center">
        <h3 className="text-danger">{error}</h3>

        <button
          className="btn btn-primary mt-3"
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="container py-5">

      <div className="d-flex justify-content-between align-items-center mb-4">

        <div>
          <h1 className="fw-bold">
            My Orders
          </h1>

          <p className="text-muted">
            View your order history and order details.
          </p>
        </div>

        <Link
          to="/products"
          className="btn btn-primary"
        >
          Continue Shopping
        </Link>

      </div>

      {orders.length === 0 ? (

        <div className="text-center py-5">

          <div
            style={{
              fontSize: "60px",
            }}
          >
            📦
          </div>

          <h3 className="mt-3">
            No Orders Yet
          </h3>

          <p className="text-muted">
            You haven't placed any orders yet.
          </p>

          <Link
            to="/products"
            className="btn btn-primary"
          >
            Start Shopping
          </Link>

        </div>

      ) : (

        <div className="row g-4">

          {orders.map((order) => (

            <div
              className="col-12"
              key={order._id}
            >

              <div className="card shadow-sm border-0">

                <div className="card-body">

                  {/* ORDER HEADER */}

                  <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">

                    <div>

                      <h5 className="fw-bold mb-1">
                        Order #{order._id}
                      </h5>

                      <small className="text-muted">
                        {new Date(
                          order.createdAt
                        ).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                        })}
                      </small>

                    </div>

                    <div className="text-end">

                      <span
                        className={`badge ${
                          order.paymentStatus === "Paid"
                            ? "bg-success"
                            : "bg-warning text-dark"
                        }`}
                      >
                        {order.paymentStatus}
                      </span>

                      <br />

                      <span
                        className={`badge mt-2 ${
                          order.status === "Delivered"
                            ? "bg-success"
                            : order.status === "Cancelled"
                            ? "bg-danger"
                            : "bg-primary"
                        }`}
                      >
                        {order.status}
                      </span>

                    </div>

                  </div>

                  <hr />

                  {/* PRODUCTS */}

                  <div>

                    {order.orderItems?.map(
                      (item, index) => {

                        const product =
                          item.product;

                        return (
                          <div
                            key={item._id || index}
                            className="d-flex align-items-center mb-3"
                          >

                            {product?.image && (
                              <img
                                src={product.image}
                                alt={product.name}
                                style={{
                                  width: "70px",
                                  height: "70px",
                                  objectFit: "cover",
                                  borderRadius: "8px",
                                  marginRight: "15px",
                                }}
                              />
                            )}

                            <div className="flex-grow-1">

                              <h6 className="mb-1">
                                {product?.name ||
                                  "Product"}
                              </h6>

                              <small className="text-muted">
                                Qty: {item.qty}
                              </small>

                            </div>

                            <strong>
                              ₹
                              {(
                                Number(item.price) *
                                Number(item.qty)
                              ).toLocaleString("en-IN")}
                            </strong>

                          </div>
                        );
                      }
                    )}

                  </div>

                  <hr />

                  {/* FOOTER */}

                  <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">

                    <div>

                      <span className="text-muted">
                        Payment:
                      </span>{" "}

                      <strong>
                        {order.paymentMethod}
                      </strong>

                      <br />

                      <span className="text-muted">
                        Total:
                      </span>{" "}

                      <strong className="fs-5">
                        ₹
                        {Number(
                          order.totalPrice
                        ).toLocaleString("en-IN")}
                      </strong>

                    </div>

                    <Link
                      to={`/orders/${order._id}`}
                      className="btn btn-outline-primary"
                    >
                      View Order
                    </Link>

                  </div>

                </div>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}

export default MyOrders;