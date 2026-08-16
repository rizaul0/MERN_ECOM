import React from "react";
import { Link, useParams } from "react-router-dom";

function OrderSuccess() {
  const { id } = useParams();

  return (
    <div className="container py-5 text-center">

      <div className="card shadow-sm border-0 mx-auto p-5"
           style={{ maxWidth: "600px" }}>

        <div
          className="mx-auto mb-4 d-flex align-items-center justify-content-center rounded-circle bg-success text-white"
          style={{
            width: "80px",
            height: "80px",
            fontSize: "40px",
          }}
        >
          ✓
        </div>

        <h1 className="fw-bold text-success">
          Order Placed Successfully!
        </h1>

        <p className="text-muted mt-3">
          Thank you for shopping with MERN ECOM.
        </p>

        <p>
          Your Order ID:
        </p>

        <strong>
          {id}
        </strong>

        <div className="d-flex justify-content-center gap-3 mt-4">

          <Link
            to="/products"
            className="btn btn-primary"
          >
            Continue Shopping
          </Link>

          <Link
            to="/"
            className="btn btn-outline-secondary"
          >
            Go Home
          </Link>

        </div>

      </div>

    </div>
  );
}

export default OrderSuccess;