require("dotenv").config();

const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const User = require("./model/User.js");
const Product = require("./model/products.js");
const Orders = require("./model/Orders.js");

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected for seeding");

    // =====================================================
    // PASSWORD
    // =====================================================

    const password = await bcrypt.hash("Password123!", 10);

    // =====================================================
    // ADMIN
    // =====================================================

    const admin = await User.findOneAndUpdate(
      { email: "admin@example.com" },
      {
        name: "Store Admin",
        email: "admin@example.com",
        password,
        role: "admin",
        verified: true,
        isVerified: true,
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );

    // =====================================================
    // CUSTOMERS
    // =====================================================

    const customerData = [
      {
        name: "Riya Sharma",
        email: "riya@example.com",
      },
      {
        name: "Aman Verma",
        email: "aman@example.com",
      },
      {
        name: "Priya Singh",
        email: "priya@example.com",
      },
      {
        name: "Rahul Kumar",
        email: "rahul@example.com",
      },
      {
        name: "Sneha Gupta",
        email: "sneha@example.com",
      },
      {
        name: "Arjun Mehta",
        email: "arjun@example.com",
      },
      {
        name: "Neha Patel",
        email: "neha@example.com",
      },
      {
        name: "Vikash Yadav",
        email: "vikash@example.com",
      },
    ];

    const customers = [];

    for (const data of customerData) {
      const customer = await User.findOneAndUpdate(
        { email: data.email },
        {
          name: data.name,
          email: data.email,
          password,
          role: "user",
          verified: true,
          isVerified: true,
        },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true,
        }
      );

      customers.push(customer);
    }

    console.log(`Seeded ${customers.length} customers`);

    // =====================================================
    // PRODUCTS
    // =====================================================

    const productData = [
      {
        name: "Everyday Cotton T-Shirt",
        price: 799,
        description:
          "Soft, breathable cotton t-shirt for everyday wear.",
        category: "Clothing",
        stock: 40,
        image:
          "https://placehold.co/800x800/png?text=Cotton+T-Shirt",
      },

      {
        name: "Wireless Headphones",
        price: 2499,
        description:
          "Comfortable wireless headphones with clear audio.",
        category: "Electronics",
        stock: 18,
        image:
          "https://placehold.co/800x800/png?text=Headphones",
      },

      {
        name: "Everyday Backpack",
        price: 1899,
        description:
          "Durable backpack for work and travel.",
        category: "Accessories",
        stock: 25,
        image:
          "https://placehold.co/800x800/png?text=Backpack",
      },

      {
        name: "Mechanical Keyboard",
        price: 3499,
        description:
          "Mechanical keyboard with RGB lighting.",
        category: "Electronics",
        stock: 15,
        image:
          "https://placehold.co/800x800/png?text=Keyboard",
      },

      {
        name: "Wireless Mouse",
        price: 999,
        description:
          "Ergonomic wireless mouse for work and gaming.",
        category: "Electronics",
        stock: 30,
        image:
          "https://placehold.co/800x800/png?text=Mouse",
      },

      {
        name: "Running Shoes",
        price: 2999,
        description:
          "Lightweight running shoes for daily workouts.",
        category: "Footwear",
        stock: 22,
        image:
          "https://placehold.co/800x800/png?text=Running+Shoes",
      },

      {
        name: "Smart Watch",
        price: 4999,
        description:
          "Smart watch with fitness and notification tracking.",
        category: "Electronics",
        stock: 12,
        image:
          "https://placehold.co/800x800/png?text=Smart+Watch",
      },

      {
        name: "Denim Jacket",
        price: 2299,
        description:
          "Classic denim jacket for casual outfits.",
        category: "Clothing",
        stock: 20,
        image:
          "https://placehold.co/800x800/png?text=Denim+Jacket",
      },

      {
        name: "Travel Water Bottle",
        price: 699,
        description:
          "Stainless steel insulated water bottle.",
        category: "Accessories",
        stock: 50,
        image:
          "https://placehold.co/800x800/png?text=Water+Bottle",
      },

      {
        name: "Laptop Stand",
        price: 1499,
        description:
          "Adjustable aluminum laptop stand.",
        category: "Accessories",
        stock: 28,
        image:
          "https://placehold.co/800x800/png?text=Laptop+Stand",
      },

      {
        name: "USB-C Hub",
        price: 1799,
        description:
          "Multi-port USB-C hub for laptops.",
        category: "Electronics",
        stock: 17,
        image:
          "https://placehold.co/800x800/png?text=USB-C+Hub",
      },

      {
        name: "Casual Sneakers",
        price: 2499,
        description:
          "Comfortable sneakers for everyday use.",
        category: "Footwear",
        stock: 24,
        image:
          "https://placehold.co/800x800/png?text=Sneakers",
      },
    ];

    const products = [];

    for (const data of productData) {
      const product = await Product.findOneAndUpdate(
        { name: data.name },
        data,
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true,
        }
      );

      products.push(product);
    }

    console.log(`Seeded ${products.length} products`);

    // =====================================================
    // DELETE OLD SEEDED ORDERS
    // =====================================================

    await Orders.deleteMany({
      razorpayOrderId: /^seed_/,
    });

    // =====================================================
    // HELPER
    // =====================================================

    const orderItem = (product, qty) => ({
      product: product._id,
      qty,
      price: product.price,
    });

    const address = (customer, city, postalCode) => ({
      fullName: customer.name,
      address: "21 Demo Street",
      city,
      postalCode,
      country: "India",
    });

    // =====================================================
    // ORDERS
    // =====================================================

    const orders = [

      // ===================================================
      // 1 - RAZORPAY - DELIVERED
      // ===================================================

      {
        user: customers[0]._id,

        orderItems: [
          orderItem(products[0], 2),
          orderItem(products[4], 1),
        ],

        shippingAddress: address(
          customers[0],
          "Mumbai",
          "400001"
        ),

        paymentMethod: "Razorpay",
        paymentStatus: "Paid",
        status: "Delivered",

        totalPrice:
          products[0].price * 2 +
          products[4].price,

        razorpayOrderId: "seed_razorpay_001",
        razorpayPaymentId: "seed_payment_001",
        razorpaySignature: "seed_signature_001",

        paidAt: new Date(),
        invoiceEmailed: true,
      },

      // ===================================================
      // 2 - COD - DELIVERED
      // ===================================================

      {
        user: customers[1]._id,

        orderItems: [
          orderItem(products[5], 1),
          orderItem(products[8], 2),
        ],

        shippingAddress: address(
          customers[1],
          "Delhi",
          "110001"
        ),

        paymentMethod: "Cash on Delivery",
        paymentStatus: "Paid",
        status: "Delivered",

        totalPrice:
          products[5].price +
          products[8].price * 2,

        invoiceEmailed: true,
      },

      // ===================================================
      // 3 - RAZORPAY - SHIPPED
      // ===================================================

      {
        user: customers[2]._id,

        orderItems: [
          orderItem(products[1], 1),
          orderItem(products[2], 1),
        ],

        shippingAddress: address(
          customers[2],
          "Bangalore",
          "560001"
        ),

        paymentMethod: "Razorpay",
        paymentStatus: "Paid",
        status: "Shipped",

        totalPrice:
          products[1].price +
          products[2].price,

        razorpayOrderId: "seed_razorpay_002",
        razorpayPaymentId: "seed_payment_002",
        razorpaySignature: "seed_signature_002",

        paidAt: new Date(),
        invoiceEmailed: true,
      },

      // ===================================================
      // 4 - COD - PROCESSING
      // ===================================================

      {
        user: customers[3]._id,

        orderItems: [
          orderItem(products[3], 1),
        ],

        shippingAddress: address(
          customers[3],
          "Jaipur",
          "302001"
        ),

        paymentMethod: "Cash on Delivery",
        paymentStatus: "Pending",
        status: "Processing",

        totalPrice: products[3].price,

        invoiceEmailed: false,
      },

      // ===================================================
      // 5 - RAZORPAY - PROCESSING
      // ===================================================

      {
        user: customers[4]._id,

        orderItems: [
          orderItem(products[6], 1),
          orderItem(products[9], 1),
        ],

        shippingAddress: address(
          customers[4],
          "Kolkata",
          "700001"
        ),

        paymentMethod: "Razorpay",
        paymentStatus: "Paid",
        status: "Processing",

        totalPrice:
          products[6].price +
          products[9].price,

        razorpayOrderId: "seed_razorpay_003",
        razorpayPaymentId: "seed_payment_003",
        razorpaySignature: "seed_signature_003",

        paidAt: new Date(),
        invoiceEmailed: true,
      },

      // ===================================================
      // 6 - RAZORPAY - PENDING
      // ===================================================

      {
        user: customers[5]._id,

        orderItems: [
          orderItem(products[10], 1),
        ],

        shippingAddress: address(
          customers[5],
          "Pune",
          "411001"
        ),

        paymentMethod: "Razorpay",
        paymentStatus: "Pending",
        status: "Pending",

        totalPrice: products[10].price,

        razorpayOrderId: "seed_razorpay_004",

        invoiceEmailed: false,
      },

      // ===================================================
      // 7 - COD - SHIPPED
      // ===================================================

      {
        user: customers[6]._id,

        orderItems: [
          orderItem(products[11], 1),
          orderItem(products[0], 1),
        ],

        shippingAddress: address(
          customers[6],
          "Ahmedabad",
          "380001"
        ),

        paymentMethod: "Cash on Delivery",
        paymentStatus: "Pending",
        status: "Shipped",

        totalPrice:
          products[11].price +
          products[0].price,

        invoiceEmailed: false,
      },

      // ===================================================
      // 8 - RAZORPAY - CANCELLED / FAILED
      // ===================================================

      {
        user: customers[7]._id,

        orderItems: [
          orderItem(products[7], 1),
        ],

        shippingAddress: address(
          customers[7],
          "Lucknow",
          "226001"
        ),

        paymentMethod: "Razorpay",
        paymentStatus: "Failed",
        status: "Cancelled",

        totalPrice: products[7].price,

        razorpayOrderId: "seed_razorpay_failed_005",
        razorpayPaymentId: "seed_payment_failed_005",

        invoiceEmailed: false,
      },

      // ===================================================
      // 9
      // ===================================================

      {
        user: customers[0]._id,

        orderItems: [
          orderItem(products[6], 1),
        ],

        shippingAddress: address(
          customers[0],
          "Mumbai",
          "400001"
        ),

        paymentMethod: "Razorpay",
        paymentStatus: "Paid",
        status: "Delivered",

        totalPrice: products[6].price,

        razorpayOrderId: "seed_razorpay_006",
        razorpayPaymentId: "seed_payment_006",
        razorpaySignature: "seed_signature_006",

        paidAt: new Date(),
        invoiceEmailed: true,
      },

      // ===================================================
      // 10
      // ===================================================

      {
        user: customers[1]._id,

        orderItems: [
          orderItem(products[3], 1),
          orderItem(products[4], 2),
        ],

        shippingAddress: address(
          customers[1],
          "Delhi",
          "110001"
        ),

        paymentMethod: "Cash on Delivery",
        paymentStatus: "Paid",
        status: "Delivered",

        totalPrice:
          products[3].price +
          products[4].price * 2,

        invoiceEmailed: true,
      },

      // ===================================================
      // 11
      // ===================================================

      {
        user: customers[2]._id,

        orderItems: [
          orderItem(products[8], 3),
        ],

        shippingAddress: address(
          customers[2],
          "Bangalore",
          "560001"
        ),

        paymentMethod: "Razorpay",
        paymentStatus: "Paid",
        status: "Shipped",

        totalPrice:
          products[8].price * 3,

        razorpayOrderId: "seed_razorpay_007",
        razorpayPaymentId: "seed_payment_007",
        razorpaySignature: "seed_signature_007",

        paidAt: new Date(),
        invoiceEmailed: true,
      },

      // ===================================================
      // 12
      // ===================================================

      {
        user: customers[3]._id,

        orderItems: [
          orderItem(products[1], 2),
        ],

        shippingAddress: address(
          customers[3],
          "Jaipur",
          "302001"
        ),

        paymentMethod: "Cash on Delivery",
        paymentStatus: "Pending",
        status: "Pending",

        totalPrice:
          products[1].price * 2,

        invoiceEmailed: false,
      },

      // ===================================================
      // 13
      // ===================================================

      {
        user: customers[4]._id,

        orderItems: [
          orderItem(products[5], 1),
          orderItem(products[11], 1),
        ],

        shippingAddress: address(
          customers[4],
          "Kolkata",
          "700001"
        ),

        paymentMethod: "Razorpay",
        paymentStatus: "Paid",
        status: "Processing",

        totalPrice:
          products[5].price +
          products[11].price,

        razorpayOrderId: "seed_razorpay_008",
        razorpayPaymentId: "seed_payment_008",
        razorpaySignature: "seed_signature_008",

        paidAt: new Date(),
        invoiceEmailed: true,
      },

      // ===================================================
      // 14
      // ===================================================

      {
        user: customers[5]._id,

        orderItems: [
          orderItem(products[2], 2),
        ],

        shippingAddress: address(
          customers[5],
          "Pune",
          "411001"
        ),

        paymentMethod: "Cash on Delivery",
        paymentStatus: "Pending",
        status: "Processing",

        totalPrice:
          products[2].price * 2,

        invoiceEmailed: false,
      },

      // ===================================================
      // 15
      // ===================================================

      {
        user: customers[6]._id,

        orderItems: [
          orderItem(products[9], 1),
          orderItem(products[10], 1),
        ],

        shippingAddress: address(
          customers[6],
          "Ahmedabad",
          "380001"
        ),

        paymentMethod: "Razorpay",
        paymentStatus: "Paid",
        status: "Delivered",

        totalPrice:
          products[9].price +
          products[10].price,

        razorpayOrderId: "seed_razorpay_009",
        razorpayPaymentId: "seed_payment_009",
        razorpaySignature: "seed_signature_009",

        paidAt: new Date(),
        invoiceEmailed: true,
      },

      // ===================================================
      // 16
      // ===================================================

      {
        user: customers[7]._id,

        orderItems: [
          orderItem(products[0], 3),
        ],

        shippingAddress: address(
          customers[7],
          "Lucknow",
          "226001"
        ),

        paymentMethod: "Cash on Delivery",
        paymentStatus: "Pending",
        status: "Pending",

        totalPrice:
          products[0].price * 3,

        invoiceEmailed: false,
      },

      // ===================================================
      // 17
      // ===================================================

      {
        user: customers[0]._id,

        orderItems: [
          orderItem(products[4], 1),
          orderItem(products[8], 1),
        ],

        shippingAddress: address(
          customers[0],
          "Mumbai",
          "400001"
        ),

        paymentMethod: "Razorpay",
        paymentStatus: "Paid",
        status: "Delivered",

        totalPrice:
          products[4].price +
          products[8].price,

        razorpayOrderId: "seed_razorpay_010",
        razorpayPaymentId: "seed_payment_010",
        razorpaySignature: "seed_signature_010",

        paidAt: new Date(),
        invoiceEmailed: true,
      },

      // ===================================================
      // 18
      // ===================================================

      {
        user: customers[2]._id,

        orderItems: [
          orderItem(products[7], 1),
          orderItem(products[0], 2),
        ],

        shippingAddress: address(
          customers[2],
          "Bangalore",
          "560001"
        ),

        paymentMethod: "Razorpay",
        paymentStatus: "Failed",
        status: "Cancelled",

        totalPrice:
          products[7].price +
          products[0].price * 2,

        razorpayOrderId:
          "seed_razorpay_failed_011",

        razorpayPaymentId:
          "seed_payment_failed_011",

        invoiceEmailed: false,
      },

      // ===================================================
      // 19
      // ===================================================

      {
        user: customers[4]._id,

        orderItems: [
          orderItem(products[3], 2),
        ],

        shippingAddress: address(
          customers[4],
          "Kolkata",
          "700001"
        ),

        paymentMethod: "Cash on Delivery",
        paymentStatus: "Pending",
        status: "Shipped",

        totalPrice:
          products[3].price * 2,

        invoiceEmailed: false,
      },

      // ===================================================
      // 20
      // ===================================================

      {
        user: customers[6]._id,

        orderItems: [
          orderItem(products[1], 1),
          orderItem(products[6], 1),
        ],

        shippingAddress: address(
          customers[6],
          "Ahmedabad",
          "380001"
        ),

        paymentMethod: "Razorpay",
        paymentStatus: "Paid",
        status: "Processing",

        totalPrice:
          products[1].price +
          products[6].price,

        razorpayOrderId: "seed_razorpay_012",
        razorpayPaymentId: "seed_payment_012",
        razorpaySignature: "seed_signature_012",

        paidAt: new Date(),
        invoiceEmailed: true,
      },
    ];

    // =====================================================
    // INSERT ORDERS
    // =====================================================

    await Orders.insertMany(orders);

    // =====================================================
    // SUMMARY
    // =====================================================

    console.log("");
    console.log("======================================");
    console.log("DATABASE SEEDED SUCCESSFULLY");
    console.log("======================================");

    console.log(`Admin: 1`);
    console.log(`Customers: ${customers.length}`);
    console.log(`Products: ${products.length}`);
    console.log(`Orders: ${orders.length}`);

    console.log("");
    console.log("Login credentials");
    console.log("--------------------------------------");
    console.log("Admin:");
    console.log("Email: admin@example.com");
    console.log("Password: Password123!");

    console.log("");
    console.log("Customer:");
    console.log("Email: riya@example.com");
    console.log("Password: Password123!");

  } catch (error) {
    console.error("SEED FAILED:", error);

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();

    console.log("MongoDB disconnected");
  }
};

seedDatabase();