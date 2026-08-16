const Orders = require("../model/Orders.js");

const createOrder = async (req, res) => {
  try {
    const { userId, products, totalAmount, status,paymentMethod,
      shippingAddress } = req.body;
    const newOrder = new Orders({
      user: userId,
      orderItems: products,
      totalPrice: totalAmount,
      status,
      paymentMethod,
      shippingAddress
    });
    await newOrder.save();
    res.status(201).json(newOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const getOrders = async (req, res) => {
  try {
    const orders = await Orders.find({}).populate("user", "name email"); // Populate user details//
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const getMyOrders = async (req, res) => {
  try {
    const userId = req.user._id;

    const myOrders = await Orders.find({
      user: userId,
    })
      .populate("orderItems.product", "name price image")
      .sort({ createdAt: -1 });

    res.json(myOrders);

  } catch (error) {
    console.error("GET MY ORDERS ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};



const updateOrderStatus = async (req, res) => {
  try {
    const order = await Orders.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }   
    order.status = req.body.status || order.status;
    await order.save();
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getMyOrders,
  updateOrderStatus
};
    
