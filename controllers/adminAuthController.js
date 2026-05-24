const Admin = require("../models/Admin");
const Otp = require("../models/Otp");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const otpEmail = require("../emails/otpEmail");

const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const generateOtp = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

/* ================= ADMIN LOGIN ================= */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });
    if (!admin)
      return res.status(404).json({ message: "Admin not found" });

    const match = await bcrypt.compare(password, admin.password);
    if (!match)
      return res.status(400).json({ message: "Invalid password" });

    const token = jwt.sign(
      { id: admin._id, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      admin: { id: admin._id, email: admin.email },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= FORGOT PASSWORD (SAME AS USER) ================= */
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const admin = await Admin.findOne({ email });
    if (!admin)
      return res.status(404).json({ message: "Admin not found" });

    const otp = generateOtp();

    await Otp.findOneAndUpdate(
      { email },
      { otp, expiresAt: Date.now() + 10 * 60 * 1000 },
      { upsert: true }
    );

    await transporter.sendMail({
      to: email,
      subject: "🔐 ST Academy Admin Password Reset OTP",
      html: otpEmail({ name: "Admin", otp }),
    });

    res.json({ message: "OTP sent" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= VERIFY OTP (SAME AS USER) ================= */
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const record = await Otp.findOne({ email, otp });
    if (!record || record.expiresAt < Date.now()) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await Admin.updateOne({ email }, { password: hashed });
    await Otp.deleteOne({ email });

    res.json({ message: "Admin password reset successful" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= RESEND OTP (SAME AS USER) ================= */
exports.resendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    const admin = await Admin.findOne({ email });
    if (!admin)
      return res.status(404).json({ message: "Admin not found" });

    const otp = generateOtp();

    await Otp.findOneAndUpdate(
      { email },
      { otp, expiresAt: Date.now() + 10 * 60 * 1000 },
      { upsert: true }
    );

    await transporter.sendMail({
      to: email,
      subject: "🔁 Resent OTP – ST Academy Admin",
      html: otpEmail({ name: "Admin", otp }),
    });

    res.json({ message: "OTP resent" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
