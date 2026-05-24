const express = require("express");
const router = express.Router();
const adminAuth = require("../middleware/adminAuth");
const { getAdminOverview }= require("../controllers/adminOverviewController");

const {
  login,
  forgotPassword,
  verifyOtp,
  resendOtp,
} = require("../controllers/adminAuthController");

router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyOtp);
router.post("/resend-otp", resendOtp);

router.get("/admin/overview", adminAuth, getAdminOverview);


module.exports = router;
