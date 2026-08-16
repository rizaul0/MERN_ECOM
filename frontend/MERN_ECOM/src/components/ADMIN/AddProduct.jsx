import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../../styles/AddProduct.css";

function AddProduct() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    description: "",
    category: "",
    stock: "",
  });

  const [image, setImage] = useState(null);

  const [imagePreview, setImagePreview] = useState("");

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");


  // =====================================
  // HANDLE TEXT INPUT
  // =====================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };


  // =====================================
  // HANDLE IMAGE
  // =====================================

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) {
      return;
    }

    setImage(file);

    // Preview image
    setImagePreview(
      URL.createObjectURL(file)
    );
  };


  // =====================================
  // SUBMIT
  // =====================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // Basic validation

    if (!formData.name.trim()) {
      setError("Product name is required.");
      return;
    }

    if (!formData.price) {
      setError("Product price is required.");
      return;
    }

    if (!formData.description.trim()) {
      setError("Product description is required.");
      return;
    }

    if (!formData.category.trim()) {
      setError("Product category is required.");
      return;
    }

    if (formData.stock === "") {
      setError("Product stock is required.");
      return;
    }

    if (!image) {
      setError("Please select a product image.");
      return;
    }


    try {
      setLoading(true);

      const token =
        localStorage.getItem("token");


      // =====================================
      // CREATE FORMDATA
      // =====================================

      const data = new FormData();

      data.append(
        "name",
        formData.name
      );

      data.append(
        "price",
        formData.price
      );

      data.append(
        "description",
        formData.description
      );

      data.append(
        "category",
        formData.category
      );

      data.append(
        "stock",
        formData.stock
      );

      data.append(
        "image",
        image
      );


      // =====================================
      // SEND TO BACKEND
      // =====================================

      const response = await axios.post(
        "http://localhost:5000/api/products",
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );


      console.log(
        "Product created:",
        response.data
      );


      setSuccess(
        "Product added successfully!"
      );


      // Clear form

      setFormData({
        name: "",
        price: "",
        description: "",
        category: "",
        stock: "",
      });

      setImage(null);
      setImagePreview("");


      // Reset file input

      const fileInput =
        document.getElementById(
          "product-image"
        );

      if (fileInput) {
        fileInput.value = "";
      }


    } catch (error) {

      console.error(
        "Add product error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to add product."
      );

    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="add-product-page">

      <div className="add-product-container">

        {/* =========================
            HEADER
        ========================= */}

        <div className="add-product-header">

          <div>
            <h1>
              Add Product
            </h1>

            <p>
              Add a new product to your store
            </p>
          </div>

          <button
            type="button"
            className="back-button"
            onClick={() =>
              navigate("/admin")
            }
          >
            ← Back to Dashboard
          </button>

        </div>


        {/* =========================
            ALERTS
        ========================= */}

        {error && (
          <div className="product-alert error">
            {error}
          </div>
        )}

        {success && (
          <div className="product-alert success">
            {success}
          </div>
        )}


        {/* =========================
            FORM
        ========================= */}

        <form
          onSubmit={handleSubmit}
          className="add-product-form"
        >

          {/* =========================
              LEFT SIDE
          ========================= */}

          <div className="product-form-left">

            <div className="form-section">

              <h2>
                Product Information
              </h2>


              {/* NAME */}

              <div className="form-group">

                <label htmlFor="name">
                  Product Name
                </label>

                <input
                  type="text"
                  id="name"
                  name="name"
                  placeholder="Enter product name"
                  value={formData.name}
                  onChange={handleChange}
                />

              </div>


              {/* PRICE */}

              <div className="form-group">

                <label htmlFor="price">
                  Price
                </label>

                <div className="price-input">

                  <span>
                    ₹
                  </span>

                  <input
                    type="number"
                    id="price"
                    name="price"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={handleChange}
                  />

                </div>

              </div>


              {/* CATEGORY */}

              <div className="form-group">

                <label htmlFor="category">
                  Category
                </label>

                <input
                  type="text"
                  id="category"
                  name="category"
                  placeholder="e.g. Electronics"
                  value={formData.category}
                  onChange={handleChange}
                />

              </div>


              {/* STOCK */}

              <div className="form-group">

                <label htmlFor="stock">
                  Stock
                </label>

                <input
                  type="number"
                  id="stock"
                  name="stock"
                  placeholder="Enter stock quantity"
                  min="0"
                  value={formData.stock}
                  onChange={handleChange}
                />

              </div>


              {/* DESCRIPTION */}

              <div className="form-group">

                <label htmlFor="description">
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  rows="6"
                  placeholder="Enter product description..."
                  value={formData.description}
                  onChange={handleChange}
                />

              </div>

            </div>

          </div>


          {/* =========================
              RIGHT SIDE
          ========================= */}

          <div className="product-form-right">

            <div className="form-section">

              <h2>
                Product Image
              </h2>

              <p className="image-help">
                Upload an image for your product.
              </p>


              {/* IMAGE PREVIEW */}

              <div className="image-preview">

                {imagePreview ? (

                  <img
                    src={imagePreview}
                    alt="Product preview"
                  />

                ) : (

                  <div className="image-placeholder">

                    <span>
                      🖼️
                    </span>

                    <p>
                      No image selected
                    </p>

                  </div>

                )}

              </div>


              {/* FILE INPUT */}

              <div className="form-group">

                <label htmlFor="product-image">
                  Product Image
                </label>

                <input
                  type="file"
                  id="product-image"
                  accept="image/*"
                  onChange={handleImageChange}
                />

              </div>

            </div>


            {/* =========================
                SUBMIT
            ========================= */}

            <button
              type="submit"
              className="add-product-button"
              disabled={loading}
            >

              {loading
                ? "Adding Product..."
                : "➕ Add Product"}

            </button>

          </div>

        </form>

      </div>

    </div>
  );
}

export default AddProduct;