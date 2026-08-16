const Orders = require("../model/Orders.js");
const User = require("../model/User.js");
const Product = require("../model/products.js");

const getAnalytics = async (req, res) => {
  try {
    // ==========================================
    // BASIC COUNTS
    // ==========================================

    const totalUsers = await User.countDocuments();

    const totalProducts = await Product.countDocuments();

    const totalOrders = await Orders.countDocuments();


    // ==========================================
    // REVENUE
    // ==========================================

    const revenueResult = await Orders.aggregate([
      {
        $match: {
          paymentStatus: "Paid",
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: "$totalPrice",
          },
        },
      },
    ]);

    const totalRevenue =
      revenueResult.length > 0
        ? revenueResult[0].totalRevenue
        : 0;


    // ==========================================
    // AVERAGE ORDER VALUE
    // ==========================================

    const averageOrderResult = await Orders.aggregate([
      {
        $match: {
          paymentStatus: "Paid",
        },
      },
      {
        $group: {
          _id: null,
          averageOrderValue: {
            $avg: "$totalPrice",
          },
        },
      },
    ]);

    const averageOrderValue =
      averageOrderResult.length > 0
        ? averageOrderResult[0].averageOrderValue
        : 0;


    // ==========================================
    // ORDER STATUS
    // ==========================================

    const pendingOrders =
      await Orders.countDocuments({
        status: "Pending",
      });

    const processingOrders =
      await Orders.countDocuments({
        status: "Processing",
      });

    const shippedOrders =
      await Orders.countDocuments({
        status: "Shipped",
      });

    const deliveredOrders =
      await Orders.countDocuments({
        status: "Delivered",
      });

    const cancelledOrders =
      await Orders.countDocuments({
        status: "Cancelled",
      });


    // ==========================================
    // PAYMENT STATUS
    // ==========================================

    const paidPayments =
      await Orders.countDocuments({
        paymentStatus: "Paid",
      });

    const pendingPayments =
      await Orders.countDocuments({
        paymentStatus: "Pending",
      });

    const failedPayments =
      await Orders.countDocuments({
        paymentStatus: "Failed",
      });


    // ==========================================
    // PAYMENT METHOD
    // ==========================================

    const paymentMethods =
      await Orders.aggregate([
        {
          $group: {
            _id: "$paymentMethod",

            orders: {
              $sum: 1,
            },

            revenue: {
              $sum: {
                $cond: [
                  {
                    $eq: [
                      "$paymentStatus",
                      "Paid",
                    ],
                  },
                  "$totalPrice",
                  0,
                ],
              },
            },
          },
        },

        {
          $sort: {
            orders: -1,
          },
        },
      ]);


    // ==========================================
    // RECENT ORDERS
    // ==========================================

    const recentOrders =
      await Orders.find({})
        .populate(
          "user",
          "name email"
        )
        .populate(
          "orderItems.product",
          "name price image"
        )
        .sort({
          createdAt: -1,
        })
        .limit(10);


    // ==========================================
    // LAST 7 DAYS SALES
    // ==========================================

    const sevenDaysAgo = new Date();

    sevenDaysAgo.setDate(
      sevenDaysAgo.getDate() - 7
    );

    const salesLast7Days =
      await Orders.aggregate([
        {
          $match: {
            paymentStatus: "Paid",

            createdAt: {
              $gte: sevenDaysAgo,
            },
          },
        },

        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
              },
            },

            revenue: {
              $sum: "$totalPrice",
            },

            orders: {
              $sum: 1,
            },
          },
        },

        {
          $sort: {
            "_id": 1,
          },
        },
      ]);


    // ==========================================
    // LAST 30 DAYS SALES
    // ==========================================

    const thirtyDaysAgo =
      new Date();

    thirtyDaysAgo.setDate(
      thirtyDaysAgo.getDate() - 30
    );

    const salesLast30Days =
      await Orders.aggregate([
        {
          $match: {
            paymentStatus: "Paid",

            createdAt: {
              $gte: thirtyDaysAgo,
            },
          },
        },

        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
              },
            },

            revenue: {
              $sum: "$totalPrice",
            },

            orders: {
              $sum: 1,
            },
          },
        },

        {
          $sort: {
            "_id": 1,
          },
        },
      ]);


    // ==========================================
    // TOP SELLING PRODUCTS
    // ==========================================

    const topProducts =
      await Orders.aggregate([
        {
          $match: {
            paymentStatus: "Paid",
          },
        },

        {
          $unwind: "$orderItems",
        },

        {
          $group: {
            _id: "$orderItems.product",

            quantitySold: {
              $sum: "$orderItems.qty",
            },

            revenue: {
              $sum: {
                $multiply: [
                  "$orderItems.qty",
                  "$orderItems.price",
                ],
              },
            },
          },
        },

        {
          $sort: {
            quantitySold: -1,
          },
        },

        {
          $limit: 10,
        },

        {
          $lookup: {
            from: "products",

            localField: "_id",

            foreignField: "_id",

            as: "product",
          },
        },

        {
          $unwind: {
            path: "$product",

            preserveNullAndEmptyArrays:
              true,
          },
        },

        {
          $project: {
            _id: 1,

            quantitySold: 1,

            revenue: 1,

            productName:
              "$product.name",

            image:
              "$product.image",

            price:
              "$product.price",

            stock:
              "$product.stock",
          },
        },
      ]);


    // ==========================================
    // LOW STOCK PRODUCTS
    // ==========================================

    const lowStockProducts =
      await Product.find({
        stock: {
          $gt: 0,
          $lte: 10,
        },
      })
        .select(
          "name image price stock"
        )
        .sort({
          stock: 1,
        })
        .limit(10);


    // ==========================================
    // OUT OF STOCK PRODUCTS
    // ==========================================

    const outOfStockProducts =
      await Product.countDocuments({
        stock: 0,
      });


    // ==========================================
    // NEW USERS - LAST 7 DAYS
    // ==========================================

    const newUsersLast7Days =
      await User.countDocuments({
        createdAt: {
          $gte: sevenDaysAgo,
        },
      });


    // ==========================================
    // NEW USERS - LAST 30 DAYS
    // ==========================================

    const newUsersLast30Days =
      await User.countDocuments({
        createdAt: {
          $gte: thirtyDaysAgo,
        },
      });


    // ==========================================
    // USER ROLE COUNTS
    // ==========================================

    const userRoles =
      await User.aggregate([
        {
          $group: {
            _id: "$role",

            count: {
              $sum: 1,
            },
          },
        },
      ]);


    // ==========================================
    // TOTAL ITEMS SOLD
    // ==========================================

    const itemsSoldResult =
      await Orders.aggregate([
        {
          $match: {
            paymentStatus: "Paid",
          },
        },

        {
          $unwind: "$orderItems",
        },

        {
          $group: {
            _id: null,

            totalItemsSold: {
              $sum: "$orderItems.qty",
            },
          },
        },
      ]);

    const totalItemsSold =
      itemsSoldResult.length > 0
        ? itemsSoldResult[0]
            .totalItemsSold
        : 0;


    // ==========================================
    // RESPONSE
    // ==========================================

    res.json({
      success: true,

      // ----------------------------------------
      // OVERVIEW
      // ----------------------------------------

      overview: {
        totalUsers,

        totalProducts,

        totalOrders,

        totalRevenue,

        averageOrderValue,

        totalItemsSold,

        outOfStockProducts,

        lowStockProducts:
          lowStockProducts.length,
      },


      // ----------------------------------------
      // ORDERS
      // ----------------------------------------

      orders: {
        pending: pendingOrders,

        processing:
          processingOrders,

        shipped:
          shippedOrders,

        delivered:
          deliveredOrders,

        cancelled:
          cancelledOrders,
      },


      // ----------------------------------------
      // PAYMENTS
      // ----------------------------------------

      payments: {
        paid: paidPayments,

        pending:
          pendingPayments,

        failed:
          failedPayments,
      },


      // ----------------------------------------
      // PAYMENT METHODS
      // ----------------------------------------

      paymentMethods,


      // ----------------------------------------
      // SALES
      // ----------------------------------------

      salesLast7Days,

      salesLast30Days,


      // ----------------------------------------
      // PRODUCTS
      // ----------------------------------------

      topProducts,

      lowStockProducts,


      // ----------------------------------------
      // USERS
      // ----------------------------------------

      newUsersLast7Days,

      newUsersLast30Days,

      userRoles,


      // ----------------------------------------
      // RECENT ORDERS
      // ----------------------------------------

      recentOrders,
    });

  } catch (error) {

    console.error(
      "ANALYTICS ERROR:",
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


module.exports = {
  getAnalytics,
};