require("dotenv").config();

const Razorpay = require("razorpay");
const crypto = require("crypto");

const Orders = require("../model/Orders.js");
const Product = require("../model/products.js");

const sendInvoiceEmail = require("../utils/sendInvoice.js");

// =====================================================
// RAZORPAY CONFIGURATION
// =====================================================

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// =====================================================
// CREATE ORDER
// =====================================================

const createOrder = async (req, res) => {
  try {
    const userId = req.user._id;

    const {
      products,
      shippingAddress,
      paymentMethod = "Razorpay",
    } = req.body;

    // -------------------------------------------------
    // VALIDATION
    // -------------------------------------------------

    if (!products || products.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No products provided",
      });
    }

    if (!shippingAddress) {
      return res.status(400).json({
        success: false,
        message: "Shipping address is required",
      });
    }

    // -------------------------------------------------
    // GET PRODUCTS
    // -------------------------------------------------

    const productIds = products.map(
      (item) => item.productId
    );

    const dbProducts = await Product.find({
      _id: { $in: productIds },
    });

    if (dbProducts.length !== products.length) {
      return res.status(400).json({
        success: false,
        message: "One or more products not found",
      });
    }

    // -------------------------------------------------
    // CALCULATE TOTAL
    // -------------------------------------------------

    let totalPrice = 0;

    const orderItems = products.map((item) => {
      const dbProduct = dbProducts.find(
        (product) =>
          product._id.toString() ===
          item.productId
      );

      if (!dbProduct) {
        throw new Error("Product not found");
      }

      if (dbProduct.stock < item.qty) {
        throw new Error(
          `${dbProduct.name} does not have enough stock`
        );
      }

      const price = Number(dbProduct.price);
      const qty = Number(item.qty);

      totalPrice += price * qty;

      return {
        product: dbProduct._id,
        qty,
        price,
      };
    });

    // =================================================
    // COD
    // =================================================

    if (paymentMethod === "COD") {
      console.log("CREATING COD ORDER");

      const order = await Orders.create({
        user: userId,
        orderItems,
        shippingAddress,
        paymentMethod: "COD",
        totalPrice,

        paymentStatus: "Pending",
        status: "Processing",
      });

      // ------------------------------------------------
      // REDUCE STOCK
      // ------------------------------------------------

      for (const item of orderItems) {
        await Product.findByIdAndUpdate(
          item.product,
          {
            $inc: {
              stock: -item.qty,
            },
          }
        );
      }

      // ------------------------------------------------
      // RETURN RESPONSE IMMEDIATELY
      // ------------------------------------------------

      res.status(201).json({
        success: true,
        paymentMethod: "COD",
        orderId: order._id,
        message: "COD order placed successfully",
      });

      // ------------------------------------------------
      // SEND INVOICE AFTER RESPONSE
      // ------------------------------------------------

      try {
        const updatedOrder =
          await Orders.findById(order._id)
            .populate("user", "name email")
            .populate(
              "orderItems.product",
              "name price image"
            );

        await sendInvoiceEmail(updatedOrder);

        updatedOrder.invoiceEmailed = true;

        await updatedOrder.save();

        console.log(
          "COD INVOICE SENT SUCCESSFULLY"
        );

      } catch (emailError) {

        console.error(
          "COD INVOICE EMAIL ERROR:",
          emailError
        );
      }

      return;
    }

    // =================================================
    // RAZORPAY
    // =================================================

    console.log(
      "CREATING RAZORPAY ORDER"
    );

    console.log(
      "RAZORPAY TOTAL:",
      totalPrice
    );

    if (totalPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order amount",
      });
    }

    // ------------------------------------------------
    // CREATE RAZORPAY ORDER
    // ------------------------------------------------

    const razorpayOrder =
      await razorpay.orders.create({
        amount: Math.round(
          totalPrice * 100
        ),

        currency: "INR",

        receipt:
          `receipt_${Date.now()}`,
      });

    console.log(
      "RAZORPAY ORDER CREATED:",
      razorpayOrder.id
    );

    // ------------------------------------------------
    // CREATE OUR MONGODB ORDER
    // ------------------------------------------------

    const order = await Orders.create({
      user: userId,

      orderItems,

      shippingAddress,

      paymentMethod: "Razorpay",

      totalPrice,

      paymentStatus: "Pending",

      status: "Pending",

      razorpayOrderId:
        razorpayOrder.id,
    });

    // ------------------------------------------------
    // RETURN RAZORPAY DETAILS
    // ------------------------------------------------

    return res.status(201).json({
      success: true,

      paymentMethod: "Razorpay",

      orderId: order._id,

      razorpayOrderId:
        razorpayOrder.id,

      amount:
        razorpayOrder.amount,

      currency:
        razorpayOrder.currency,

      key:
        process.env.RAZORPAY_KEY_ID,
    });

  } catch (error) {

    console.error(
      "CREATE ORDER ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Unable to create order",
    });
  }
};

// =====================================================
// VERIFY RAZORPAY PAYMENT
// =====================================================

const verifyPayment = async (req, res) => {
  try {

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    // -------------------------------------------------
    // VALIDATION
    // -------------------------------------------------

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Incomplete payment information",
      });
    }

    // -------------------------------------------------
    // FIND OUR ORDER
    // -------------------------------------------------

    const order =
      await Orders.findOne({
        razorpayOrderId:
          razorpay_order_id,

        user: req.user._id,
      });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // -------------------------------------------------
    // DUPLICATE PAYMENT
    // -------------------------------------------------

    if (
      order.paymentStatus === "Paid"
    ) {
      return res.status(200).json({
        success: true,
        message:
          "Payment already verified",
        orderId: order._id,
        invoiceSent:
          order.invoiceEmailed || false,
      });
    }

    // -------------------------------------------------
    // GENERATE SIGNATURE
    // -------------------------------------------------

    const generatedSignature =
      crypto
        .createHmac(
          "sha256",
          process.env.RAZORPAY_KEY_SECRET
        )
        .update(
          `${order.razorpayOrderId}|${razorpay_payment_id}`
        )
        .digest("hex");

    // -------------------------------------------------
    // TIMING SAFE COMPARISON
    // -------------------------------------------------

    const generatedBuffer =
      Buffer.from(
        generatedSignature,
        "utf8"
      );

    const receivedBuffer =
      Buffer.from(
        razorpay_signature,
        "utf8"
      );

    const isSignatureValid =
      generatedBuffer.length ===
        receivedBuffer.length &&
      crypto.timingSafeEqual(
        generatedBuffer,
        receivedBuffer
      );

    if (!isSignatureValid) {

      order.paymentStatus =
        "Failed";

      await order.save();

      return res.status(400).json({
        success: false,
        message:
          "Invalid payment signature",
      });
    }

    // =================================================
    // PAYMENT SUCCESS
    // =================================================

    order.paymentStatus =
      "Paid";

    order.status =
      "Processing";

    order.razorpayPaymentId =
      razorpay_payment_id;

    order.razorpaySignature =
      razorpay_signature;

    order.paidAt =
      new Date();

    await order.save();

    // =================================================
    // REDUCE STOCK
    // =================================================

    for (const item of order.orderItems) {

      const updatedProduct =
        await Product.findOneAndUpdate(
          {
            _id: item.product,

            stock: {
              $gte: item.qty,
            },
          },
          {
            $inc: {
              stock: -item.qty,
            },
          },
          {
            new: true,
          }
        );

      if (!updatedProduct) {

        console.error(
          "STOCK UPDATE FAILED:",
          item.product
        );
      }
    }

    // =================================================
    // GET UPDATED ORDER
    // =================================================

    const updatedOrder =
      await Orders.findById(
        order._id
      )
        .populate(
          "user",
          "name email"
        )
        .populate(
          "orderItems.product",
          "name price image"
        );

    // =================================================
    // SEND INVOICE
    // =================================================

    // Send the response to the frontend first.
    // Email should NOT block payment success.

    res.status(200).json({
      success: true,

      message:
        "Payment verified successfully",

      orderId:
        updatedOrder._id,

      paymentStatus:
        updatedOrder.paymentStatus,

      orderStatus:
        updatedOrder.status,

      invoiceSent: false,
    });

    // =================================================
    // SEND INVOICE IN BACKGROUND
    // =================================================

    try {

      await sendInvoiceEmail(
        updatedOrder
      );

      updatedOrder.invoiceEmailed =
        true;

      await updatedOrder.save();

      console.log(
        "RAZORPAY INVOICE SENT SUCCESSFULLY"
      );

    } catch (invoiceError) {

      console.error(
        "RAZORPAY INVOICE EMAIL ERROR:",
        invoiceError
      );
    }

  } catch (error) {

    console.error(
      "VERIFY PAYMENT ERROR:",
      error
    );

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message:
          error.message ||
          "Payment verification failed",
      });
    }
  }
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  createOrder,
  verifyPayment,
};