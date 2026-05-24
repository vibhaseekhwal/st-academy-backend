const express = require("express");
const router = express.Router();
const userAuth = require("../middleware/userAuth");
const adminAuth = require("../middleware/adminAuth");

const {
  createPaymentOrder,
  verifyPayment,
  getTrainingPaymentInfo,
  getAllPayments,
} = require("../controllers/paymentController");

router.post("/create-order", userAuth, createPaymentOrder);
router.post("/verify", userAuth, verifyPayment);
router.get("/training-info", userAuth, getTrainingPaymentInfo);
router.get("/admin/all", adminAuth, getAllPayments);

module.exports = router;
