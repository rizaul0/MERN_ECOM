import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Register.css";
import axios from "axios";
function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  setError("");

  if (formData.password !== formData.confirmPassword) {
    setError("Passwords do not match");
    return;
  }

  if (formData.password.length < 6) {
    setError("Password must be at least 6 characters");
    return;
  }

  setLoading(true);

  try {
    const response = await axios.post(
      "http://localhost:5000/api/auth/register",
      {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    // Axios already gives you the response data
    const data = response.data;

    console.log("REGISTER SUCCESS:", data);

    // Send email to OTP page through React Router state
    navigate("/otp", {
      state: {
        email: data.email,
      },
    });

  } catch (error) {
    console.error(
      "REGISTER ERROR:",
      error.response?.data || error.message
    );

    setError(
      error.response?.data?.message ||
      "Registration failed"
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="register-page">

      <div className="register-container">

        <Link
          to="/"
          className="register-logo"
        >
          🛍️ MERN ECOM
        </Link>

        <div className="register-card">

          <h1>Create Account</h1>

          <p className="register-subtitle">
            Join MERN ECOM and start shopping
          </p>

          {error && (
            <div className="register-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* Name */}

            <div className="register-form-group">

              <label htmlFor="name">
                Full Name
              </label>

              <input
                type="text"
                id="name"
                name="name"
                placeholder="Enter your name"
                value={formData.name}
                onChange={handleChange}
                required
              />

            </div>

            {/* Email */}

            <div className="register-form-group">

              <label htmlFor="email">
                Email Address
              </label>

              <input
                type="email"
                id="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />

            </div>

            {/* Password */}

            <div className="register-form-group">

              <label htmlFor="password">
                Password
              </label>

              <input
                type="password"
                id="password"
                name="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                required
              />

            </div>

            {/* Confirm Password */}

            <div className="register-form-group">

              <label htmlFor="confirmPassword">
                Confirm Password
              </label>

              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />

            </div>

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading
                ? "Creating Account..."
                : "Create Account"}
            </button>

          </form>

          <div className="login-link">

            Already have an account?

            <Link to="/login">
              Login
            </Link>

          </div>

        </div>

        <Link
          to="/"
          className="back-home"
        >
          ← Back to Shop
        </Link>

      </div>

    </div>
  );
}

export default Register;