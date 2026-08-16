import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "../../styles/AdminAnalytics.css";

function Analytics() {
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // FETCH ANALYTICS
  // ==========================================

  useEffect(() => {
    const fetchAnalytics = async () => {
      const token = localStorage.getItem("token");

      let user = null;

      try {
        user = JSON.parse(localStorage.getItem("user"));
      } catch {
        user = null;
      }

      // ==========================================
      // FRONTEND ADMIN CHECK
      // ==========================================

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
          "http://localhost:5000/api/analytics",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setData(response.data);
      } catch (error) {
        console.error("Analytics error:", error);

        if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          navigate("/");
          return;
        }

        setError(
          error.response?.data?.message ||
            "Unable to load analytics"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [navigate]);

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="admin-analytics-page">
        <div className="analytics-loading">
          Loading analytics...
        </div>
      </div>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (error) {
    return (
      <div className="admin-analytics-page">
        <div className="analytics-error">
          {error}
        </div>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  // ==========================================
  // SAFE DATA
  // ==========================================

  const overview = data.overview || {};

  const orders = data.orders || {};

  const payments = data.payments || {};

  const recentOrders = data.recentOrders || [];

  const topProducts = data.topProducts || [];

  const salesLast7Days = data.salesLast7Days || [];

  // ==========================================
  // ORDER STATUS
  // ==========================================

  const getStatusCount = (status) => {
    return orders[status.toLowerCase()] || 0;
  };

  // ==========================================
  // PAYMENT STATUS
  // ==========================================

  const getPaymentCount = (status) => {
    return payments[status.toLowerCase()] || 0;
  };

  // ==========================================
  // TOTAL SALES LAST 7 DAYS
  // ==========================================

  const last7DaysRevenue = salesLast7Days.reduce(
    (total, day) => total + (day.revenue || 0),
    0
  );

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="admin-analytics-page">

      <div className="admin-analytics-container">

        {/* ======================================
            HEADER
        ====================================== */}

        <div className="analytics-header">

          <div>
            <span className="admin-label">
              ADMIN PANEL
            </span>

            <h1>
              Analytics Dashboard
            </h1>

            <p>
              Overview of your store performance
            </p>
          </div>

          <Link
            to="/"
            className="back-store-button"
          >
            ← Back to Store
          </Link>

        </div>


        {/* ======================================
            STAT CARDS
        ====================================== */}

        <div className="analytics-stats">

          {/* REVENUE */}

          <Link
  to="/admin/orders"
  className="analytics-card"
>

            <div className="stat-icon revenue">
              ₹
            </div>

            <div>

              <span>
                Total Revenue
              </span>

              <strong>
                ₹
                {(overview.totalRevenue || 0)
                  .toLocaleString("en-IN")}
              </strong>

            </div>

          </Link>


          {/* ORDERS */}

          <Link
  to="/admin/orders"
  className="analytics-card"
>

            <div className="stat-icon orders">
              📦
            </div>

            <div>

              <span>
                Total Orders
              </span>

              <strong>
                {overview.totalOrders || 0}
              </strong>

            </div>

          </Link>


          {/* USERS */}

            <Link
  to="/admin/users"
  className="analytics-card"
>

            <div className="stat-icon users">
              👥
            </div>

            <div>

              <span>
                Total Users
              </span>

              <strong>
                {overview.totalUsers || 0}
              </strong>

            </div>

          </Link>


          {/* PRODUCTS */}

         <Link
  to="/admin/products"
  className="analytics-card"
>

            <div className="stat-icon products">
              🛍️
            </div>

            <div>

              <span>
                Products
              </span>

              <strong>
                {overview.totalProducts || 0}
              </strong>

            </div>

          </Link>

        </div>


        {/* ======================================
            EXTRA OVERVIEW
        ====================================== */}

        <div className="analytics-grid">

          <div className="analytics-panel">

            <h2>
              Store Overview
            </h2>

            <div className="status-list">

              <div className="status-row">

                <span>
                  Average Order Value
                </span>

                <strong>
                  ₹
                  {(overview.averageOrderValue || 0)
                    .toLocaleString("en-IN")}
                </strong>

              </div>


              <div className="status-row">

                <span>
                  Items Sold
                </span>

                <strong>
                  {overview.totalItemsSold || 0}
                </strong>

              </div>


              <div className="status-row">

                <span>
                  Out of Stock
                </span>

                <strong>
                  {overview.outOfStockProducts || 0}
                </strong>

              </div>


              <div className="status-row">

                <span>
                  Low Stock
                </span>

                <strong>
                  {overview.lowStockProducts || 0}
                </strong>

              </div>

            </div>

          </div>


          {/* LAST 7 DAYS */}

          <div className="analytics-panel">

            <h2>
              Last 7 Days
            </h2>

            <div className="payment-stats">

              <div className="payment-box paid">

                <span>
                  Revenue
                </span>

                <strong>
                  ₹
                  {last7DaysRevenue.toLocaleString(
                    "en-IN"
                  )}
                </strong>

              </div>


              <div className="payment-box pending">

                <span>
                  Orders
                </span>

                <strong>
                  {salesLast7Days.reduce(
                    (total, day) =>
                      total + (day.orders || 0),
                    0
                  )}
                </strong>

              </div>

            </div>

          </div>

        </div>


        {/* ======================================
            ORDER OVERVIEW
        ====================================== */}

        <div className="analytics-grid">

          <div className="analytics-panel">

            <h2>
              Order Overview
            </h2>

            <div className="status-list">

              <div className="status-row">

                <span>
                  Pending
                </span>

                <strong>
                  {getStatusCount("Pending")}
                </strong>

              </div>


              <div className="status-row">

                <span>
                  Processing
                </span>

                <strong>
                  {getStatusCount("Processing")}
                </strong>

              </div>


              <div className="status-row">

                <span>
                  Shipped
                </span>

                <strong>
                  {getStatusCount("Shipped")}
                </strong>

              </div>


              <div className="status-row">

                <span>
                  Delivered
                </span>

                <strong>
                  {getStatusCount("Delivered")}
                </strong>

              </div>


              <div className="status-row">

                <span>
                  Cancelled
                </span>

                <strong>
                  {getStatusCount("Cancelled")}
                </strong>

              </div>

            </div>

          </div>


          {/* ====================================
              PAYMENT OVERVIEW
          ==================================== */}

          <div className="analytics-panel">

            <h2>
              Payment Overview
            </h2>

            <div className="payment-stats">

              <div className="payment-box paid">

                <span>
                  Paid
                </span>

                <strong>
                  {getPaymentCount("Paid")}
                </strong>

              </div>


              <div className="payment-box pending">

                <span>
                  Pending
                </span>

                <strong>
                  {getPaymentCount("Pending")}
                </strong>

              </div>


              <div className="payment-box failed">

                <span>
                  Failed
                </span>

                <strong>
                  {getPaymentCount("Failed")}
                </strong>

              </div>

            </div>

          </div>

        </div>


        {/* ======================================
            RECENT ORDERS
        ====================================== */}

        <div className="analytics-panel recent-orders">

          <div className="panel-header">

            <h2>
              Recent Orders
            </h2>

            <Link to="/admin/orders">
              View All
            </Link>

          </div>


          {recentOrders.length === 0 ? (

            <p className="no-data">
              No orders yet.
            </p>

          ) : (

            <div className="orders-table">

              <div className="orders-table-header">

                <span>
                  Customer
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

              </div>


              {recentOrders.map((order) => (

                <div
                  className="orders-table-row"
                  key={order._id}
                >

                  <span>
                    {order.user?.name ||
                      "Unknown"}
                  </span>


                  <span>
                    ₹
                    {(order.totalPrice || 0)
                      .toLocaleString("en-IN")}
                  </span>


                  <span>
                    {order.paymentStatus}
                  </span>


                  <span>

                    <b
                      className={`order-status ${
                        order.status?.toLowerCase() || ""
                      }`}
                    >
                      {order.status}
                    </b>

                  </span>

                </div>

              ))}

            </div>

          )}

        </div>


        {/* ======================================
            BEST SELLING PRODUCTS
        ====================================== */}

        <div className="analytics-panel">

          <div className="panel-header">

            <h2>
              Best Selling Products
            </h2>

          </div>


          {topProducts.length === 0 ? (

            <p className="no-data">
              No sales yet.
            </p>

          ) : (

            <div className="best-products">

              {topProducts.map((item) => (

                <div
                  className="best-product"
                  key={item._id}
                >

                  <img
                    src={item.image}
                    alt={item.productName}
                  />


                  <div>

                    <strong>
                      {item.productName}
                    </strong>

                    <span>
                      {item.quantitySold} sold
                    </span>

                  </div>


                  <b>
                    ₹
                    {(item.revenue || 0)
                      .toLocaleString("en-IN")}
                  </b>

                </div>

              ))}

            </div>

          )}

        </div>


        {/* ======================================
            SALES LAST 7 DAYS
        ====================================== */}

        <div className="analytics-panel">

          <div className="panel-header">

            <h2>
              Sales - Last 7 Days
            </h2>

          </div>


          {salesLast7Days.length === 0 ? (

            <p className="no-data">
              No sales in the last 7 days.
            </p>

          ) : (

            <div className="status-list">

              {salesLast7Days.map((day) => (

                <div
                  className="status-row"
                  key={day._id}
                >

                  <span>
                    {day._id}
                  </span>

                  <span>
                    {day.orders} orders
                  </span>

                  <strong>
                    ₹
                    {(day.revenue || 0)
                      .toLocaleString("en-IN")}
                  </strong>

                </div>

              ))}

            </div>

          )}

        </div>


      </div>

    </div>
  );
}

export default Analytics;