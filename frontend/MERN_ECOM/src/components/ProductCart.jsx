import React from 'react'
import { Link } from 'react-router-dom'

function ProductCart({ product }) {
  return (
   <div className="card h-100 shadow-sm">
    <Link to={`/product/${product._id}`} className="text-decoration-none text-dark">
      <img src={product.image} className="card-img-top" alt={product.name} />
      <div className="card-body d-flex flex-column">
        <h5 className="card-title">{product.name}</h5>
        <p className="card-text">{product.description}</p>
        <div className="mt-auto">
          <p className="card-text fw-bold">${product.price}</p>
          <button className="btn btn-primary w-100">Add to Cart</button>
        </div>
      </div>
    </Link>
    </div>
  )
}

export default ProductCart