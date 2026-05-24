const express = require("express");
const router = express.Router();

const {
  apply,
  login,
  forgotPassword,
  verifyOtp,
  resendOtp,
  updateUserProfile,
  getAllUsers,
  getUserProfile,
  getApplicationStatus
} = require("../controllers/authController");
const { getUserDashboard } = require("../controllers/dashboardController");

const userAuth = require("../middleware/userAuth");
const adminAuth = require("../middleware/adminAuth");


router.post("/apply", apply);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyOtp);
router.post("/resend-otp", resendOtp);
router.put("/user/profile", userAuth, updateUserProfile);
router.get("/user/profile", userAuth, getUserProfile);
router.get("/user/admin", adminAuth, getAllUsers);
router.get("/user/application-status", userAuth, getApplicationStatus);

router.get("/dashboard", userAuth, getUserDashboard);

module.exports = router;
