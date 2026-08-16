import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Profile.css";

function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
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

        setUser(response.data);

      } catch (error) {
        console.error(
          "Profile error:",
          error
        );

        if (
          error.response?.status === 401
        ) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          navigate("/login");
          return;
        }

        setError(
          error.response?.data?.message ||
            "Unable to load profile"
        );

      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);


  // ===============================
  // LOGOUT
  // ===============================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/");
    window.location.reload();
  };


  // ===============================
  // LOADING
  // ===============================

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-login-card">
          <h2>
            Loading profile...
          </h2>
        </div>
      </div>
    );
  }


  // ===============================
  // ERROR
  // ===============================

  if (error) {
    return (
      <div className="profile-page">
        <div className="profile-login-card">

          <h2 className="text-danger">
            {error}
          </h2>

          <Link
            to="/"
            className="profile-login-button"
          >
            Back to Home
          </Link>

        </div>
      </div>
    );
  }


  if (!user) {
    return null;
  }


  // ===============================
  // AVATAR INITIALS
  // ===============================

  const initials = user.name
    ? user.name
        .split(" ")
        .map((word) => word[0])
        .join("")
        .substring(0, 2)
        .toUpperCase()
    : "U";


  // ===============================
  // PROFILE
  // ===============================

  return (
    <div className="profile-page">

      <div className="profile-container">

        <div className="profile-card">

          {/* =========================
              PROFILE HEADER
          ========================= */}

          <div className="profile-top">

            <div className="profile-avatar">
              {initials}
            </div>

            <div className="profile-heading">

              <h1>
                {user.name}
              </h1>

              <p>
                {user.email}
              </p>

            </div>

            <Link
              to="/profile/edit"
              className="edit-profile-button"
            >
              ✏️ Edit Profile
            </Link>

          </div>


          {/* =========================
              ACCOUNT INFORMATION
          ========================= */}

          <div className="profile-section">

            <h2>
              Account Information
            </h2>

            <div className="profile-info-grid">

              {/* NAME */}

              <div className="profile-info">

                <span className="profile-label">
                  Full Name
                </span>

                <strong>
                  {user.name}
                </strong>

              </div>


              {/* EMAIL */}

              <div className="profile-info">

                <span className="profile-label">
                  Email Address
                </span>

                <strong>
                  {user.email}
                </strong>

              </div>
            <div className="profile-info">

  <span className="profile-label">
    Phone Number
  </span>

  <strong>
    {user.phone || "Not provided"}
  </strong>

</div>

              {/* ROLE */}

              <div className="profile-info">

                <span className="profile-label">
                  Account Type
                </span>

                <strong className="role-badge">

                  {user.role === "admin"
                    ? "Administrator"
                    : "Customer"}

                </strong>

              </div>


              {/* VERIFICATION */}

              <div className="profile-info">

                <span className="profile-label">
                  Email Status
                </span>

                {user.isVerified ? (
                  <strong className="verified-badge">
                    ✓ Verified
                  </strong>
                ) : (
                  <strong className="unverified-badge">
                    ⚠ Not Verified
                  </strong>
                )}

              </div>

            </div>

          </div>


          {/* =========================
              ADDRESS
          ========================= */}

          <div className="profile-section">

            <div className="section-heading">

              <h2>
                📍 My Address
              </h2>

              <Link
                to="/profile/edit"
                className="edit-address"
              >
                Edit
              </Link>

            </div>


            {user.address &&
            (
              user.address.fullName ||
              user.address.address ||
              user.address.city ||
              user.address.postalCode
            ) ? (

              <div className="address-card">

                <strong>
                  {user.address.fullName ||
                    user.name}
                </strong>

                <p>
                  {user.address.address}
                </p>

                <p>
                  {user.address.city},{" "}
                  {user.address.postalCode}
                </p>

                <p>
                  {user.address.country ||
                    "India"}
                </p>

              </div>

            ) : (

              <div className="no-address">

                <span>
                  📍
                </span>

                <div>

                  <strong>
                    No address saved
                  </strong>

                  <p>
                    Add your address for
                    faster checkout.
                  </p>

                </div>

                <Link
                  to="/profile/edit"
                  className="add-address-button"
                >
                  Add Address
                </Link>

              </div>

            )}

          </div>


          {/* =========================
              QUICK ACTIONS
          ========================= */}

          <div className="profile-section">

            <h2>
              Quick Actions
            </h2>

            <div className="profile-actions">

              <Link
                to="/my-orders"
                className="profile-action"
              >

                <span className="action-icon">
                  📦
                </span>

                <div>

                  <strong>
                    My Orders
                  </strong>

                  <small>
                    View your orders
                  </small>

                </div>

                <span className="action-arrow">
                  →
                </span>

              </Link>


              <Link
                to="/cart"
                className="profile-action"
              >

                <span className="action-icon">
                  🛒
                </span>

                <div>

                  <strong>
                    My Cart
                  </strong>

                  <small>
                    View items in your cart
                  </small>

                </div>

                <span className="action-arrow">
                  →
                </span>

              </Link>

            </div>

          </div>


          {/* =========================
              LOGOUT
          ========================= */}

          <div className="profile-footer">

            <button
              className="profile-logout"
              onClick={handleLogout}
            >
              🚪 Sign Out
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Profile;