import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "../../styles/AdminOrders.css";

function Orders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  // ==========================================
  // FETCH ORDERS
  // ==========================================

  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem("token");

      let user = null;

      try {
        user = JSON.parse(localStorage.getItem("user"));
      } catch {
        user = null;
      }

      // Frontend admin protection
      if (!token || !user) {
        navigate("/login");
        return;
      }

      if (user.role !== "admin") {
        navigate("/");
        return;
      }

      try {
        const response = await axios.get(
          "http://localhost:5000/api/orders",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setOrders(response.data);
      } catch (error) {
        console.error("Error loading orders:", error);

        if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          navigate("/");
          return;
        }

        setError(
          error.response?.data?.message ||
            "Unable to load orders"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [navigate]);

  // ==========================================
  // UPDATE ORDER STATUS
  // ==========================================

  const updateStatus = async (orderId, newStatus) => {
    const token = localStorage.getItem("token");

    try {
      await axios.put(
        `http://localhost:5000/api/orders/${orderId}/status`,
        {
          status: newStatus,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Update UI without reloading
      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? {
                ...order,
                status: newStatus,
              }
            : order
        )
      );
    } catch (error) {
      console.error(
        "Error updating order:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Unable to update order status"
      );
    }
  };

  // ==========================================
  // FILTER ORDERS
  // ==========================================

  const filteredOrders = orders.filter((order) => {
    const matchesStatus =
      filter === "All" ||
      order.status === filter;

    const customerName =
      order.user?.name?.toLowerCase() || "";

    const customerEmail =
      order.user?.email?.toLowerCase() || "";

    const orderId =
      order._id?.toLowerCase() || "";

    const searchText =
      search.toLowerCase();

    const matchesSearch =
      customerName.includes(searchText) ||
      customerEmail.includes(searchText) ||
      orderId.includes(searchText);

    return (
      matchesStatus &&
      matchesSearch
    );
  });

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="admin-orders-page">
        <div className="admin-orders-loading">
          Loading orders...
        </div>
      </div>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (error) {
    return (
      <div className="admin-orders-page">
        <div className="admin-orders-error">
          {error}
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="admin-orders-page">

      <div className="admin-orders-container">

        {/* =====================================
            HEADER
        ===================================== */}

        <div className="admin-orders-header">

          <div>
            <span className="admin-label">
              ADMIN PANEL
            </span>

            <h1>
              Orders
            </h1>

            <p>
              Manage and track customer orders
            </p>
          </div>

          <Link
            to="/admin/analytics"
            className="back-analytics-button"
          >
            ← Analytics
          </Link>

        </div>


        {/* =====================================
            STATS
        ===================================== */}

        <div className="order-stats">

          <div className="order-stat-card">
            <span>Total Orders</span>
            <strong>{orders.length}</strong>
          </div>

          <div className="order-stat-card">
            <span>Pending</span>
            <strong>
              {
                orders.filter(
                  (order) =>
                    order.status === "Pending"
                ).length
              }
            </strong>
          </div>

          <div className="order-stat-card">
            <span>Processing</span>
            <strong>
              {
                orders.filter(
                  (order) =>
                    order.status === "Processing"
                ).length
              }
            </strong>
          </div>

          <div className="order-stat-card">
            <span>Delivered</span>
            <strong>
              {
                orders.filter(
                  (order) =>
                    order.status === "Delivered"
                ).length
              }
            </strong>
          </div>

        </div>


        {/* =====================================
            FILTERS
        ===================================== */}

        <div className="orders-toolbar">

          <input
            type="search"
            placeholder="Search customer, email or order ID..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            className="orders-search"
          />


          <select
            value={filter}
            onChange={(e) =>
              setFilter(e.target.value)
            }
            className="orders-filter"
          >
            <option value="All">
              All Orders
            </option>

            <option value="Pending">
              Pending
            </option>

            <option value="Processing">
              Processing
            </option>

            <option value="Shipped">
              Shipped
            </option>

            <option value="Delivered">
              Delivered
            </option>

            <option value="Cancelled">
              Cancelled
            </option>
          </select>

        </div>


        {/* =====================================
            ORDERS TABLE
        ===================================== */}

        <div className="orders-panel">

          {filteredOrders.length === 0 ? (

            <div className="no-orders">
              <div>
                📦
              </div>

              <h3>
                No orders found
              </h3>

              <p>
                Try changing your search or filter.
              </p>
            </div>

          ) : (

            <div className="admin-orders-table">

              {/* TABLE HEADER */}

              <div className="admin-orders-table-header">

                <span>
                  Order
                </span>

                <span>
                  Customer
                </span>

                <span>
                  Items
                </span>

                <span>
                  Amount
                </span>

                <span>
                  Payment
                </span>

                <span>
                  Status
                </span>

                <span>
                  Date
                </span>

              </div>


              {/* ORDERS */}

              {filteredOrders.map((order) => (

                <div
                  className="admin-order-row"
                  key={order._id}
                >

                  {/* ORDER ID */}

                  <div>

                    <Link
                      to={`/admin/orders/${order._id}`}
                      className="order-id"
                    >
                      #{order._id.slice(-8)}
                    </Link>

                  </div>


                  {/* CUSTOMER */}

                  <div className="customer-info">

                    <strong>
                      {order.user?.name ||
                        "Unknown"}
                    </strong>

                    <small>
                      {order.user?.email ||
                        "No email"}
                    </small>

                  </div>


                  {/* ITEMS */}

                  <div>
                    {order.orderItems?.reduce(
                      (total, item) =>
                        total +
                        (item.qty || 0),
                      0
                    ) || 0}
                  </div>


                  {/* AMOUNT */}

                  <div className="order-amount">

                    ₹
                    {(order.totalPrice || 0)
                      .toLocaleString("en-IN")}

                  </div>


                  {/* PAYMENT */}

                  <div>

                    <span
                      className={`payment-badge ${
                        order.paymentStatus?.toLowerCase()
                      }`}
                    >
                      {order.paymentStatus}
                    </span>

                  </div>


                  {/* STATUS */}

                  <div>

                    <select
                      value={order.status}
                      onChange={(e) =>
                        updateStatus(
                          order._id,
                          e.target.value
                        )
                      }
                      className={`status-select ${order.status?.toLowerCase()}`}
                    >

                      <option value="Pending">
                        Pending
                      </option>

                      <option value="Processing">
                        Processing
                      </option>

                      <option value="Shipped">
                        Shipped
                      </option>

                      <option value="Delivered">
                        Delivered
                      </option>

                      <option value="Cancelled">
                        Cancelled
                      </option>

                    </select>

                  </div>


                  {/* DATE */}

                  <div className="order-date">

                    {new Date(
                      order.createdAt
                    ).toLocaleDateString(
                      "en-IN",
                      {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }
                    )}

                  </div>

                </div>

              ))}

            </div>

          )}

        </div>

      </div>

    </div>
  );
}

export default Orders;