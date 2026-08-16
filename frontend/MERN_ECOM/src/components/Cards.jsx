import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

function Cards() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/api/products"
        );

        setProducts(response.data);
      } catch (error) {
        console.error("Error fetching products:", error);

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

  if (loading) {
    return (
      <div className="container py-5">
        <h3>Loading products...</h3>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <h3>{error}</h3>
      </div>
    );
  }

  return (
    <div className="container px-4 py-5" id="custom-cards">

      <h2 className="pb-2 border-bottom">
        Our Products
      </h2>

      <div className="row row-cols-1 row-cols-lg-3 align-items-stretch g-4 py-5">

        {products.map((product) => (

          <div className="col" key={product._id}>

            <Link
              to={`/products/${product._id}`}
              style={{
                textDecoration: "none",
              }}
            >

              <div
                className="card card-cover h-100 overflow-hidden text-bg-dark rounded-4 shadow-lg"
                style={{
                  backgroundImage: `url("${product.image}")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  minHeight: "350px",
                }}
              >
                 <div
    className="position-absolute top-0 end-0 m-3 px-2 py-1 rounded-3"
    style={{
      backgroundColor: "rgba(0, 0, 0, 0.2)",
      backdropFilter: "blur(5px)",
    }}
  >
    <span className="text-warning">★</span>{" "}
    <span className="text-white fw-semibold">
      {product.rating
        ? product.rating.toFixed(1)
        : "0.0"}
    </span>

    {product.numReviews > 0 && (
      <small className="text-light ms-1">
        ({product.numReviews})
      </small>
    )}
  </div>

                <div className="d-flex flex-column h-100 p-5 pb-3 text-white text-shadow-1">

                  <h3 className="pt-5 mt-5 mb-4 display-6 lh-1 fw-bold">

                    {product.name}

                  </h3>


                  <ul className="d-flex list-unstyled mt-auto">

                    <li className="me-auto">

                      <span
                        className="badge bg-light text-dark"
                      >
                        ₹{product.price}
                      </span>

                    </li>


                    <li className="d-flex align-items-center me-3">

                      <small>
                        {product.category}
                      </small>

                    </li>


                    <li className="d-flex align-items-center">

                      <small>
                        {product.stock > 0
                          ? `${product.stock} left`
                          : "Out of stock"}
                      </small>

                    </li>

                  </ul>

                </div>

              </div>

            </Link>

          </div>

        ))}

      </div>

    </div>
  );
}

export default Cards;