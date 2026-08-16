const mongoose = require("mongoose");

const productSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    category: {
      type: String,
      required: true
    },
    stock: {
      type: Number,
      required: true    
    },
    image: {
    type: String,
    required: true
    },
    // Average rating
    rating: {
      type: Number,
      default: 0,
    },

    // Number of reviews
    numReviews: {
      type: Number,
      default: 0,
    },
    createdAt: {
    type: Date,
    default: Date.now
    },
    
});


module.exports = mongoose.model("Product", productSchema);

