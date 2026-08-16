import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
  useSearchParams,
} from "react-router-dom";

import axios from "axios";

import "../styles/Products.css";


function Products() {

  const [products, setProducts] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");


  // ==========================================
  // URL SEARCH
  // ==========================================

  const [searchParams] =
    useSearchParams();

  const search =
    searchParams.get("search") || "";


  // ==========================================
  // FILTER STATES
  // ==========================================

  const [
    selectedCategory,
    setSelectedCategory,
  ] = useState("All");

  const [
    minPrice,
    setMinPrice,
  ] = useState("");

  const [
    maxPrice,
    setMaxPrice,
  ] = useState("");

  const [
    minRating,
    setMinRating,
  ] = useState(0);

  const [
    inStockOnly,
    setInStockOnly,
  ] = useState(false);

  const [
    sortBy,
    setSortBy,
  ] = useState("featured");


  // ==========================================
  // FETCH PRODUCTS
  // ==========================================

  useEffect(() => {

    const fetchProducts = async () => {

      try {

        const response =
          await axios.get(
            "http://localhost:5000/api/products"
          );

        setProducts(
          response.data
        );

      } catch (error) {

        console.error(
          "Error fetching products:",
          error
        );

        setError(
          error.response?.data?.message ||
          "Failed to load products"
        );

      } finally {

        setLoading(false);

      }

    };

    fetchProducts();

  }, []);


  // ==========================================
  // GET CATEGORIES
  // ==========================================

  const categories = useMemo(() => {

    const categoryList =
      products.map(
        (product) =>
          product.category
      );

    return [
      "All",
      ...new Set(categoryList),
    ];

  }, [products]);


  // ==========================================
  // FILTER + SORT PRODUCTS
  // ==========================================

  const filteredProducts =
    useMemo(() => {

      let result = [...products];


      // ======================================
      // HEADER SEARCH
      // ======================================

      if (search.trim()) {

        const searchText =
          search
            .toLowerCase()
            .trim();

        result =
          result.filter(
            (product) =>
              `${product.name} ${product.description} ${product.category}`
                .toLowerCase()
                .includes(searchText)
          );

      }


      // ======================================
      // CATEGORY
      // ======================================

      if (
        selectedCategory !==
        "All"
      ) {

        result =
          result.filter(
            (product) =>
              product.category ===
              selectedCategory
          );

      }


      // ======================================
      // MINIMUM PRICE
      // ======================================

      if (minPrice !== "") {

        result =
          result.filter(
            (product) =>
              Number(product.price) >=
              Number(minPrice)
          );

      }


      // ======================================
      // MAXIMUM PRICE
      // ======================================

      if (maxPrice !== "") {

        result =
          result.filter(
            (product) =>
              Number(product.price) <=
              Number(maxPrice)
          );

      }


      // ======================================
      // RATING
      // ======================================

      if (minRating > 0) {

        result =
          result.filter(
            (product) =>
              Number(
                product.rating || 0
              ) >= minRating
          );

      }


      // ======================================
      // STOCK
      // ======================================

      if (inStockOnly) {

        result =
          result.filter(
            (product) =>
              product.stock > 0
          );

      }


      // ======================================
      // SORTING
      // ======================================

      switch (sortBy) {

        case "price-low":

          result.sort(
            (a, b) =>
              Number(a.price) -
              Number(b.price)
          );

          break;


        case "price-high":

          result.sort(
            (a, b) =>
              Number(b.price) -
              Number(a.price)
          );

          break;


        case "rating":

          result.sort(
            (a, b) =>
              Number(
                b.rating || 0
              ) -
              Number(
                a.rating || 0
              )
          );

          break;


        case "newest":

          result.sort(
            (a, b) =>
              new Date(
                b.createdAt
              ) -
              new Date(
                a.createdAt
              )
          );

          break;


        default:

          break;

      }


      return result;

    }, [

      products,

      search,

      selectedCategory,

      minPrice,

      maxPrice,

      minRating,

      inStockOnly,

      sortBy,

    ]);


  // ==========================================
  // CLEAR FILTERS
  // ==========================================

  const clearFilters = () => {

    setSelectedCategory("All");

    setMinPrice("");

    setMaxPrice("");

    setMinRating(0);

    setInStockOnly(false);

    setSortBy("featured");

  };


  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {

    return (

      <div className="container py-5 text-center">

        <h3>
          Loading products...
        </h3>

      </div>

    );

  }


  // ==========================================
  // ERROR
  // ==========================================

  if (error) {

    return (

      <div className="container py-5 text-center">

        <h3 className="text-danger">
          {error}
        </h3>

      </div>

    );

  }


  // ==========================================
  // UI
  // ==========================================

  return (

    <div className="products-page container-fluid px-4 py-5">


      {/* =====================================
          HEADER
      ===================================== */}

      <div className="products-header mb-4">

        <div>

          <h1 className="fw-bold">
            Our Products
          </h1>

          <p className="text-muted mb-0">

            {search
              ? `Search results for "${search}"`
              : "Find the perfect products for you"}

          </p>

        </div>


        <div className="products-count">

          {filteredProducts.length}
          {" "}
          products

        </div>

      </div>


      {/* =====================================
          SORT
      ===================================== */}

      <div className="row mb-4">

        <div className="col-md-4 ms-auto">

          <select
            className="form-select"
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value
              )
            }
          >

            <option value="featured">
              Sort: Featured
            </option>

            <option value="newest">
              Newest
            </option>

            <option value="price-low">
              Price: Low to High
            </option>

            <option value="price-high">
              Price: High to Low
            </option>

            <option value="rating">
              Highest Rated
            </option>

          </select>

        </div>

      </div>


      <div className="row">


        {/* =====================================
            SIDEBAR
        ===================================== */}

        <div className="col-lg-3 col-xl-2 mb-4">

          <div className="filter-sidebar">


            <div className="d-flex justify-content-between align-items-center mb-4">

              <h5 className="fw-bold mb-0">
                Filters
              </h5>

              <button
                type="button"
                className="btn btn-sm btn-link p-0"
                onClick={clearFilters}
              >
                Clear
              </button>

            </div>


            {/* CATEGORY */}

            <div className="filter-section">

              <h6 className="filter-title">
                Categories
              </h6>

              {categories.map(
                (category) => (

                  <div
                    className="form-check mb-2"
                    key={category}
                  >

                    <input
                      className="form-check-input"
                      type="radio"
                      name="category"
                      id={`category-${category}`}
                      checked={
                        selectedCategory ===
                        category
                      }
                      onChange={() =>
                        setSelectedCategory(
                          category
                        )
                      }
                    />

                    <label
                      className="form-check-label"
                      htmlFor={`category-${category}`}
                    >
                      {category}
                    </label>

                  </div>

                )
              )}

            </div>


            {/* PRICE */}

            <div className="filter-section">

              <h6 className="filter-title">
                Price Range
              </h6>

              <div className="row g-2">

                <div className="col-6">

                  <input
                    type="number"
                    className="form-control form-control-sm"
                    placeholder="Min"
                    min="0"
                    value={minPrice}
                    onChange={(e) =>
                      setMinPrice(
                        e.target.value
                      )
                    }
                  />

                </div>


                <div className="col-6">

                  <input
                    type="number"
                    className="form-control form-control-sm"
                    placeholder="Max"
                    min="0"
                    value={maxPrice}
                    onChange={(e) =>
                      setMaxPrice(
                        e.target.value
                      )
                    }
                  />

                </div>

              </div>

            </div>


            {/* RATING */}

            <div className="filter-section">

              <h6 className="filter-title">
                Rating
              </h6>

              {[4, 3, 2, 1].map(
                (rating) => (

                  <div
                    className="form-check mb-2"
                    key={rating}
                  >

                    <input
                      className="form-check-input"
                      type="radio"
                      name="rating"
                      id={`rating-${rating}`}
                      checked={
                        minRating ===
                        rating
                      }
                      onChange={() =>
                        setMinRating(
                          rating
                        )
                      }
                    />

                    <label
                      className="form-check-label"
                      htmlFor={`rating-${rating}`}
                    >

                      <span className="text-warning">
                        ★
                      </span>

                      {rating} & above

                    </label>

                  </div>

                )
              )}


              <div className="form-check">

                <input
                  className="form-check-input"
                  type="radio"
                  name="rating"
                  id="rating-all"
                  checked={
                    minRating === 0
                  }
                  onChange={() =>
                    setMinRating(0)
                  }
                />

                <label
                  className="form-check-label"
                  htmlFor="rating-all"
                >
                  All ratings
                </label>

              </div>

            </div>


            {/* STOCK */}

            <div className="filter-section">

              <h6 className="filter-title">
                Availability
              </h6>

              <div className="form-check">

                <input
                  className="form-check-input"
                  type="checkbox"
                  id="inStock"
                  checked={
                    inStockOnly
                  }
                  onChange={(e) =>
                    setInStockOnly(
                      e.target.checked
                    )
                  }
                />

                <label
                  className="form-check-label"
                  htmlFor="inStock"
                >
                  In Stock Only
                </label>

              </div>

            </div>


          </div>

        </div>


        {/* =====================================
            PRODUCTS
        ===================================== */}

        <div className="col-lg-9 col-xl-10">

          {filteredProducts.length === 0 ? (

            <div className="text-center py-5">

              <h4>
                No products found
              </h4>

              <p className="text-muted">
                Try changing your filters.
              </p>

              <button
                className="btn btn-primary"
                onClick={clearFilters}
              >
                Clear Filters
              </button>

            </div>

          ) : (

            <div className="row row-cols-1 row-cols-md-2 row-cols-xl-4 g-4">

              {filteredProducts.map(
                (product) => (

                  <div
                    className="col"
                    key={product._id}
                  >

                    <Link
                      to={`/products/${product._id}`}
                      className="text-decoration-none"
                    >

                      <div
                        className="card product-card h-100 border-0 shadow-sm overflow-hidden position-relative"
                      >


                        {/* IMAGE */}

                        <div className="product-image-container">

                          <img
                            src={product.image}
                            alt={product.name}
                            className="product-image"
                          />


                          {/* RATING */}

                          <div className="product-rating">

                            <span className="text-warning">
                              ★
                            </span>

                            <span className="text-white fw-semibold">

                              {product.rating
                                ? Number(
                                    product.rating
                                  ).toFixed(1)
                                : "0.0"}

                            </span>


                            {product.numReviews >
                              0 && (

                              <small className="text-light">

                                {" "}
                                (
                                {
                                  product.numReviews
                                }
                                )

                              </small>

                            )}

                          </div>


                          {/* OUT OF STOCK */}

                          {product.stock <=
                            0 && (

                            <div className="out-of-stock">
                              Out of Stock
                            </div>

                          )}

                        </div>


                        {/* CARD BODY */}

                        <div className="card-body d-flex flex-column">

                          <span className="small text-muted mb-1">
                            {product.category}
                          </span>


                          <h5 className="card-title text-dark fw-bold">
                            {product.name}
                          </h5>


                          <p className="card-text text-muted small product-description">
                            {product.description}
                          </p>


                          <div className="mt-auto">

                            <div className="d-flex justify-content-between align-items-center">

                              <span className="product-price">

                                ₹
                                {Number(
                                  product.price
                                ).toLocaleString(
                                  "en-IN"
                                )}

                              </span>


                              {product.stock >
                                0 && (

                                <span className="small text-success">

                                  {product.stock}
                                  {" "}
                                  left

                                </span>

                              )}

                            </div>

                          </div>

                        </div>

                      </div>

                    </Link>

                  </div>

                )
              )}

            </div>

          )}

        </div>

      </div>

    </div>

  );
}

export default Products;