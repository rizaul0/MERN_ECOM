import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Login.css";
import axios from "axios";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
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
  setLoading(true);

  try {
    const response = await axios.post(
      "http://localhost:5000/api/auth/login",
      formData,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const data = response.data;

    console.log("LOGIN SUCCESS:", data);

    localStorage.setItem(
      "token",
      data.token
    );

    localStorage.setItem(
      "user",
      JSON.stringify({
        _id: data._id,
        name: data.name,
        email: data.email,
        phone:data.phone,
        role: data.role,
        address: data.address
       ,

        
      })
    );

    navigate("/");

    window.location.reload();

  } catch (error) {
    console.error(
      "LOGIN ERROR:",
      error.response?.data || error.message
    );

    // Unverified user
    if (error.response?.status === 403) {
      localStorage.setItem(
        "verificationEmail",
        formData.email
      );

      navigate("/otp", {
        state: {
          email: formData.email,
        },
      });

      return;
    }

    setError(
      error.response?.data?.message ||
      "Invalid email or password"
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="login-page">

      <div className="login-container">

        {/* Logo */}
        <Link to="/" className="login-logo">
          🛍️ MERN ECOM
        </Link>

        <div className="login-card">

          <h1>Welcome Back</h1>

          <p className="login-subtitle">
            Login to your MERN ECOM account
          </p>

          {error && (
            <div className="login-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* Email */}
            <div className="form-group">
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
            <div className="form-group">
              <div className="password-label">
                <label htmlFor="password">
                  Password
                </label>

                <Link to="/forgot-password">
                  Forgot password?
                </Link>
              </div>

              <input
                type="password"
                id="password"
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            {/* Login */}
            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>

          </form>

          {/* Register */}
          <div className="register-link">
            Don't have an account?

            <Link to="/register">
              Create an account
            </Link>
          </div>

        </div>

        <Link to="/" className="back-home">
          ← Back to Shop
        </Link>

      </div>

    </div>
  );
}

export default Login;