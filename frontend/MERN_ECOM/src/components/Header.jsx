import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Header.css";

function Header() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [searchActive, setSearchActive] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef(null);
  const profileRef = useRef(null);

  const token = localStorage.getItem("token");

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  const isLoggedIn = !!token;

  // ==========================================
  // CLOSE SEARCH AND PROFILE WHEN CLICKING OUTSIDE
  // ==========================================

  useEffect(() => {
    const handleClickOutside = (event) => {
      // Search
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setSearchActive(false);
      }

      // Profile
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  // ==========================================
  // SEARCH
  // ==========================================

  const handleSearch = (e) => {
    e.preventDefault();

    const searchText = search.trim();

    if (!searchText) {
      // If empty search, just go to products
      navigate("/products");
      setSearchActive(false);
      return;
    }

    // Send search through URL
    navigate(
      `/products?search=${encodeURIComponent(
        searchText
      )}`
    );

    setSearchActive(false);
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setProfileOpen(false);

    navigate("/");

    window.location.reload();
  };

  // ==========================================
  // PROFILE TOGGLE
  // ==========================================

  const handleProfileClick = () => {
    setProfileOpen((prev) => !prev);

    // Close search if open
    setSearchActive(false);
  };

  return (
    <>
      {/* ======================================
          DARK OVERLAY
      ====================================== */}

      {searchActive && (
        <div
          className="search-overlay"
          onClick={() => setSearchActive(false)}
        />
      )}

      {/* ======================================
          HEADER
      ====================================== */}

      <header
        className={`shop-header ${
          searchActive ? "searching" : ""
        }`}
      >
        <div className="container">

          <div className="header-content">

            {/* =================================
                LOGO
            ================================= */}

            <Link
              to="/"
              className="shop-logo"
            >
              <span className="logo-icon">
                🛍️
              </span>

              <span>
                MERN ECOM
              </span>
            </Link>


            {/* =================================
                NAVIGATION
            ================================= */}

            <nav className="main-nav">

              <Link to="/products">
                Products
              </Link>

              <Link to="/categories">
                Categories
              </Link>

            </nav>


            {/* =================================
                SEARCH
            ================================= */}

            <form
              ref={searchRef}
              className={`search-form ${
                searchActive
                  ? "search-active"
                  : ""
              }`}
              onSubmit={handleSearch}
            >

              <span className="search-icon">
                🔍
              </span>

              <input
                type="search"
                placeholder="Search products..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                onFocus={() =>
                  setSearchActive(true)
                }
                aria-label="Search products"
              />

              {search && (
                <button
                  type="button"
                  className="clear-search"
                  onClick={() => setSearch("")}
                >
                  ×
                </button>
              )}

              <button
                type="submit"
                className="search-submit"
              >
                Search
              </button>

            </form>


            {/* =================================
                RIGHT SIDE
            ================================= */}

            <div className="header-right">

              {/* Cart */}

              <Link
                to="/cart"
                className="cart-link"
              >
                🛒 Cart
              </Link>


              {/* Profile / Login */}

              {isLoggedIn ? (

                <div
                  className="profile-dropdown"
                  ref={profileRef}
                >

                  <button
                    type="button"
                    className={`profile-button ${
                      profileOpen
                        ? "profile-active"
                        : ""
                    }`}
                    onClick={handleProfileClick}
                  >

                    <img
                      src={
                        user?.image ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                          user?.name || "User"
                        )}`
                      }
                      alt="Profile"
                      className="profile-image"
                    />

                    <span className="profile-name">
                      {user?.name || "User"}
                    </span>

                    <span
                      className={`dropdown-arrow ${
                        profileOpen
                          ? "arrow-up"
                          : ""
                      }`}
                    >
                      ▼
                    </span>

                  </button>


                  {profileOpen && (

                    <div className="profile-menu">

                      <Link
                        to="/profile"
                        className="profile-menu-item"
                        onClick={() =>
                          setProfileOpen(false)
                        }
                      >
                        <span>👤</span>
                        <span>My Profile</span>
                      </Link>


                      <Link
                        to="/my-orders"
                        className="profile-menu-item"
                        onClick={() =>
                          setProfileOpen(false)
                        }
                      >
                        <span>📦</span>
                        <span>My Orders</span>
                      </Link>


                      <Link
                        to="/cart"
                        className="profile-menu-item"
                        onClick={() =>
                          setProfileOpen(false)
                        }
                      >
                        <span>🛒</span>
                        <span>My Cart</span>
                      </Link>


                      <div className="profile-divider" />


                      <button
                        type="button"
                        className="profile-menu-item logout-button"
                        onClick={handleLogout}
                      >
                        <span>🚪</span>
                        <span>Sign Out</span>
                      </button>

                    </div>

                  )}

                </div>

              ) : (

                <div className="auth-buttons">

                  <Link
                    to="/login"
                    className="login-button"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    className="signup-button"
                  >
                    Sign Up
                  </Link>

                </div>

              )}

            </div>

          </div>

        </div>
      </header>
    </>
  );
}

export default Header;