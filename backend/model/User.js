const mongoose = require("mongoose");

const User = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },
    phone: {
  type: String,
  default: "",
},

    password: {
      type: String,
      required: true,
    },

    otp: {
      type: String,
    },

    otpExpires: {
      type: Date,
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    // =========================
    // USER ADDRESS
    // =========================

    address: {
      fullName: {
        type: String,
        default: "",
      },

      address: {
        type: String,
        default: "",
      },

      city: {
        type: String,
        default: "",
      },
      state: {
    type: String,
    default: "",
      },

      postalCode: {
        type: String,
        default: "",
      },

      country: {
        type: String,
        default: "India",
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", User);