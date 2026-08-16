const Cart = require("../model/Cart");

// ==========================================
// GET CART
// ==========================================

const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      user: req.user._id,
    }).populate("items.product");

    if (!cart) {
      return res.json({
        items: [],
      });
    }

    res.json(cart);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


// ==========================================
// ADD TO CART
// ==========================================

const addToCart = async (req, res) => {
  try {

    const { productId, quantity } = req.body;

    if (!productId || !quantity) {
      return res.status(400).json({
        message: "Product and quantity are required",
      });
    }

    const product = await require("../model/products.js")
      .findById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        message: "Not enough stock available",
      });
    }


    let cart = await Cart.findOne({
      user: req.user._id,
    });


    // Create cart if user doesn't have one
    if (!cart) {

      cart = await Cart.create({
        user: req.user._id,

        items: [
          {
            product: productId,
            quantity,
          },
        ],
      });

    } else {

      const existingItem =
        cart.items.find(
          (item) =>
            item.product.toString() ===
            productId
        );


      if (existingItem) {

        const newQuantity =
          existingItem.quantity + quantity;

        if (newQuantity > product.stock) {
          return res.status(400).json({
            message: "Cannot add more than available stock",
          });
        }

        existingItem.quantity =
          newQuantity;

      } else {

        cart.items.push({
          product: productId,
          quantity,
        });

      }

      await cart.save();
    }


    const updatedCart =
      await Cart.findOne({
        user: req.user._id,
      }).populate("items.product");


    res.status(200).json(updatedCart);

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};


// ==========================================
// UPDATE QUANTITY
// ==========================================

const updateCartItem = async (req, res) => {

  try {

    const { productId, quantity } =
      req.body;

    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found",
      });
    }


    const item = cart.items.find(
      (item) =>
        item.product.toString() ===
        productId
    );


    if (!item) {
      return res.status(404).json({
        message: "Product not in cart",
      });
    }


    const product =
      await require("../model/products.js")
        .findById(productId);


    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }


    if (quantity > product.stock) {
      return res.status(400).json({
        message: "Not enough stock",
      });
    }


    if (quantity <= 0) {

      cart.items =
        cart.items.filter(
          (item) =>
            item.product.toString() !==
            productId
        );

    } else {

      item.quantity = quantity;

    }


    await cart.save();


    const updatedCart =
      await Cart.findOne({
        user: req.user._id,
      }).populate("items.product");


    res.json(updatedCart);

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};


// ==========================================
// REMOVE FROM CART
// ==========================================

const removeFromCart = async (req, res) => {

  try {

    const { productId } = req.params;

    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found",
      });
    }


    cart.items =
      cart.items.filter(
        (item) =>
          item.product.toString() !==
          productId
      );


    await cart.save();


    const updatedCart =
      await Cart.findOne({
        user: req.user._id,
      }).populate("items.product");


    res.json(updatedCart);

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};


// ==========================================
// CLEAR CART
// ==========================================

const clearCart = async (req, res) => {

  try {

    await Cart.findOneAndDelete({
      user: req.user._id,
    });

    res.json({
      message: "Cart cleared",
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};


module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
};