const express = require("express");

const router = express.Router();

const {
  getAnalytics,
} = require("../controllers/analyticsController.js");

const {
  protect,
} = require("../middleware/authMiddleware.js");

const {
  admin,
} = require("../middleware/adminMiddleware.js");

router.get(
  "/",
  protect,
  admin,
  getAnalytics
);

module.exports = router;