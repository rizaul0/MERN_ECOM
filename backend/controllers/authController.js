const User = require("../model/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const sendEmail = require("../utils/sendmail");


// Generate JWT
const token = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    {
      expiresIn: "30d",
    }
  );
};


// ===============================
// REGISTER USER
// ===============================
const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    // Check if user already exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate 6 digit OTP
    const otp = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    // OTP expires after 10 minutes
    const otpExpires = new Date(
      Date.now() + 10 * 60 * 1000
    );

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      otp,
      otpExpires,
      isVerified: false,
    });

    // Send OTP email
    const message = `
Hello ${user.name},

Your OTP for email verification is:

${otp}

This OTP will expire in 10 minutes.

If you did not create an account, please ignore this email.
`;

    await sendEmail(
      user.email,
      "OTP Verification",
      message
    );

    res.status(201).json({
      message: "Registration successful. OTP sent to your email.",
      email: user.email,
    });

  } catch (error) {
    console.error("REGISTER ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};


// ===============================
// VERIFY OTP
// ===============================
const OTPVerification = async (req, res) => {
  const { email, otp } = req.body;

  try {
    // Find user
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Check if already verified
    if (user.isVerified) {
      return res.status(400).json({
        message: "Email already verified",
      });
    }

    // Check if OTP exists
    if (!user.otp) {
      return res.status(400).json({
        message: "OTP not found. Please request a new OTP.",
      });
    }

    // Check OTP expiration
    if (user.otpExpires < new Date()) {
      return res.status(400).json({
        message: "OTP has expired. Please request a new OTP.",
      });
    }

    // Compare OTP
    if (user.otp !== otp) {
      return res.status(400).json({
        message: "Invalid OTP",
      });
    }

    // OTP correct
    user.isVerified = true;

    // Remove OTP after successful verification
    user.otp = undefined;
    user.otpExpires = undefined;

    await user.save();

    res.status(200).json({
      message: "Email verified successfully",
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: token(user._id),
    });

  } catch (error) {
    console.error("OTP VERIFICATION ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};


// ===============================
// LOGIN USER
// ===============================
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Check password
    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // IMPORTANT:
    // Don't allow unverified users to login
    if (!user.isVerified) {
      return res.status(403).json({
        message: "Please verify your email before logging in",
      });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: token(user._id),
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


// ===============================
// GET ALL USERS
// ===============================
const getUsers = async (req, res) => {
  try {
    const users = await User.find({})
      .select("-password -otp -otpExpires");

    res.json(users);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password -otp -otpExpires");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json(user);

  } catch (error) {
    console.error("GET PROFILE ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};
// ===============================
// UPDATE PROFILE
// ===============================
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const {
      name,
      phone,
      address,
    } = req.body;

    // Update name
    if (name !== undefined) {
      user.name = name;
    }

    // Update phone
    if (phone !== undefined) {
      user.phone = phone;
    }

    // Update address
    if (address) {
      user.address.fullName =
        address.fullName ?? user.address.fullName;

      user.address.address =
        address.address ?? user.address.address;

      user.address.city =
        address.city ?? user.address.city;

      user.address.postalCode =
        address.postalCode ?? user.address.postalCode;
     
      user.address.state =
        address.state ?? user.address.state;
     
        user.address.country =
        address.country ?? user.address.country;
      
       
    }

    const updatedUser = await user.save();

    res.json({
      message: "Profile updated successfully",

      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role,
        isVerified: updatedUser.isVerified,
        address: updatedUser.address,
      },
    });

  } catch (error) {
    console.error(
      "UPDATE PROFILE ERROR:",
      error
    );

    res.status(500).json({
      message: error.message,
    });
  }
};


module.exports = {
  registerUser,
  loginUser,
  OTPVerification,
  getUsers,
  getProfile,
  updateProfile
};