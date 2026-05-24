const User = require("../models/User");
const Otp = require("../models/Otp");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const welcomeEmail = require("../emails/welcomeEmail");
const otpEmail = require("../emails/otpEmail");
const ExamSubmission = require("../models/ExamSubmission");



const generatePassword = () =>
  Math.random().toString(36).slice(-8);

const generateOtp = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/* ================= APPLY (REGISTER + LOGIN) ================= */
const apply = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      age,
      education,
      city,
      whySales,
      availability,
    } = req.body;

    // 1. check existing user
    const exists = await User.findOne({
      $or: [{ email }, { phone }],
    });

    if (exists) {
      return res
        .status(400)
        .json({ message: "Email or phone already registered" });
    }

    // 2. generate password
    const rawPassword = generatePassword();
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    // 3. create user
    const user = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      age,
      education,
      city,
      whySales,
      availability,
    });

    // 4. send email (welcome + password)
    await transporter.sendMail({
  to: email,
  subject: "🎉 Welcome to ST Academy",
  html: welcomeEmail({
    name,
    email,
    phone,
    password: rawPassword,
  }),
});


    // 5. generate token (auto login)
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "Application submitted successfully",
      token,
      user,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


/* ================= LOGIN ================= */
const login = async (req, res) => {
  const { emailOrPhone, password } = req.body;

  const user = await User.findOne({
    $or: [{ email: emailOrPhone }, { phone: emailOrPhone }],
  });

  if (!user)
    return res.status(400).json({ message: "User not found" });

  const match = await bcrypt.compare(password, user.password);
  if (!match)
    return res.status(400).json({ message: "Invalid password" });

  const token = jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.json({ token, user });
};

/* ================= FORGOT PASSWORD ================= */
const forgotPassword = async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user)
    return res.status(404).json({ message: "User not found" });

  const otp = generateOtp();

  await Otp.findOneAndUpdate(
    { email },
    { otp, expiresAt: Date.now() + 10 * 60 * 1000 },
    { upsert: true }
  );

  await transporter.sendMail({
  to: email,
  subject: "🔐 ST Academy Password Reset OTP",
  html: otpEmail({ name: user.name, otp }),
});


  res.json({ message: "OTP sent" });
};

/* ================= VERIFY OTP ================= */
const verifyOtp = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  const record = await Otp.findOne({ email, otp });
  if (!record || record.expiresAt < Date.now()) {
    return res.status(400).json({ message: "Invalid or expired OTP" });
  }

  const hashed = await bcrypt.hash(newPassword, 10);
  await User.updateOne({ email }, { password: hashed });
  await Otp.deleteOne({ email });

  res.json({ message: "Password reset successful" });
};

/* ================= RESEND OTP ================= */
const resendOtp = async (req, res) => {
  const { email } = req.body;
  const otp = generateOtp();

  await Otp.findOneAndUpdate(
    { email },
    { otp, expiresAt: Date.now() + 10 * 60 * 1000 },
    { upsert: true }
  );

  await transporter.sendMail({
    to: email,
    subject: "Resent OTP – ST Academy",
    html: `<h2>Your OTP: ${otp}</h2>`,
  });

  res.json({ message: "OTP resent" });
};

/* ================= UPDATE USER PROFILE ================= */
const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      name,
      email,
      phone,
      age,
      city,
      education,
    } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    /* ================= DUPLICATE CHECK ================= */
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({
          message: "Email already in use",
        });
      }
    }

    if (phone && phone !== user.phone) {
      const phoneExists = await User.findOne({ phone });
      if (phoneExists) {
        return res.status(400).json({
          message: "Phone number already in use",
        });
      }
    }

    /* ================= UPDATE ALLOWED FIELDS ================= */
    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (phone !== undefined) user.phone = phone;
    if (age !== undefined) user.age = age;
    if (city !== undefined) user.city = city;
    if (education !== undefined) user.education = education;

    await user.save();

    res.json({
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        age: user.age,
        city: user.city,
        education: user.education,
        applicationStatus: user.applicationStatus,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server error",
    });
  }
};


const getUserProfile = async (req, res) => {
  const userId = req.user.id;

  const user = await User.findById(userId).select("-password");
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const submission = await ExamSubmission.findOne({ user: userId });

  res.json({
    user,
    exam: submission
      ? {
          applicationId: submission.applicationId,
          batch: submission.batchName,
          interview: submission.interview,
        }
      : null,
  });
};

const getAllUsers = async (req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.json(users);
};

// GET USER APPLICATION STATUS (PROTECTED)
const getApplicationStatus = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId).select("applicationStatus");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      applicationStatus: user.applicationStatus,
    });
  } catch (err) {
    console.error("Status error:", err);
    res.status(500).json({ message: "Server error" });
  }
};



/* ✅ VERY IMPORTANT */
module.exports = {
  apply,
  login,
  forgotPassword,
  verifyOtp,
  resendOtp,
  updateUserProfile,
  getAllUsers,
  getUserProfile,
  getApplicationStatus,
};

