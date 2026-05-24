const mongoose = require("mongoose");   // ← YE ADD KARO
const razorpay = require("../utils/razorpay");
const crypto = require("crypto");
const Payment = require("../models/Payment");
const ExamSubmission = require("../models/ExamSubmission");
const ResultConfig = require("../models/ResultConfig");
const User = require("../models/User");
const { sendPaymentSuccessMail } = require("../emails/paymentSuccessEmail");

/* ================= CREATE ORDER ================= */
exports.createPaymentOrder = async (req, res) => {
  const userId = req.user.id;

  const submission = await ExamSubmission.findOne({ user: userId })
    .populate("batch")
    .populate("user");

  if (!submission)
    return res.status(404).json({ message: "No exam record found" });

  // Only selected users
  const isSelected =
    submission.interview.status === "SCHEDULED" &&
    submission.interview.clearStatus === "CLEARED";

  if (!isSelected) {
    return res.status(403).json({
      message: "You are not eligible for training payment",
    });
  }

  const resultConfig = await ResultConfig.findOne({
    batch: submission.batch._id,
  });

  if (!resultConfig) {
    return res.status(404).json({
      message: "Fees config not found",
    });
  }

  const order = await razorpay.orders.create({
    amount: resultConfig.fees * 100, // in paise
    currency: "INR",
    receipt: `rcpt_${submission.applicationId}`,
  });

  const payment = await Payment.create({
    user: userId,
    batch: submission.batch._id,
    submission: submission._id,
    amount: resultConfig.fees,
    razorpayOrderId: order.id,
  });

  res.json({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    key: process.env.RAZORPAY_KEY_ID,
    paymentId: payment._id,
  });
};

/* ================= VERIFY PAYMENT ================= */
exports.verifyPayment = async (req, res) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    paymentId,
  } = req.body;

  // Extra safety
  if (!paymentId || !mongoose.Types.ObjectId.isValid(paymentId)) {
    return res.status(400).json({ message: "Invalid payment ID" });
  }

  const body = razorpay_order_id + "|" + razorpay_payment_id;

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    return res.status(400).json({ message: "Invalid signature" });
  }

  try {
    const payment = await Payment.findById(paymentId).populate("user");

    if (!payment) {
      return res.status(404).json({ message: "Payment record not found" });
    }

    if (payment.status === "PAID") {
      return res.json({ message: "Already paid", payment });
    }

    payment.status = "PAID";
    payment.razorpayPaymentId = razorpay_payment_id;
    payment.razorpaySignature = razorpay_signature;
    await payment.save();

  // ✅ REAL EMAIL SEND
await sendPaymentSuccessMail({
  to: payment.user.email,
  name: payment.user.name,
  amount: payment.amount,
});


    res.json({ message: "Payment successful", payment });
  } catch (err) {
    console.error("Verify error:", err);
    res.status(500).json({ message: "Server error during verification" });
  }
};


exports.getTrainingPaymentInfo = async (req, res) => {
  const userId = req.user.id;

  const user = await User.findById(userId).select("-password");
  const submission = await ExamSubmission.findOne({ user: userId })
    .populate("batch", "name");

  if (!submission) {
    return res.status(404).json({ message: "No exam record found" });
  }

  const resultConfig = await ResultConfig.findOne({
    batch: submission.batch,
  });

  const latestPayment = await Payment.findOne({
    user: userId,
    batch: submission.batch,
  }).sort({ createdAt: -1 });

  const interview = submission.interview;

  const trainingSelected =
    interview.status === "SCHEDULED" &&
    interview.clearStatus === "CLEARED";

  res.json({
    user: {
      name: user.name,
      email: user.email,
      phone: user.phone,
      applicationStatus: user.applicationStatus,
    },

    exam: {
      batchName: submission.batchName,
      status: "SUBMITTED",
    },

    interview: {
      status: interview.status,
      clearStatus: interview.clearStatus,
    },

    training: {
      status: trainingSelected ? "SELECTED" : "NOT_SELECTED",
      feesAmount: trainingSelected ? resultConfig?.fees ?? null : null,
      feesStatus: trainingSelected
        ? latestPayment
          ? latestPayment.status   // PAID / PENDING
          : "PENDING"
        : null,
    },
  });
};


/* ===============================
   ADMIN: GET ALL PAYMENTS
=============================== */
exports.getAllPayments = async (req, res) => {
  const payments = await Payment.find()
    .populate("user", "name email phone applicationStatus")
    .populate("batch", "name startDate")
    .populate("submission")
    .sort({ createdAt: -1 });

  const formatted = payments.map(p => {
    const sub = p.submission;

    const correctAnswers = sub
      ? sub.answerSheet.filter(a => a.isCorrect).length
      : 0;

    return {
      paymentId: p._id,
      razorpayOrderId: p.razorpayOrderId,
      razorpayPaymentId: p.razorpayPaymentId,

      user: p.user,
      batch: p.batch,

      exam: sub
        ? {
            applicationId: sub.applicationId,
            totalQuestions: sub.totalQuestions,
            attemptedQuestions: sub.attemptedQuestions,
            correctAnswers,
          }
        : null,

      interview: sub?.interview || null,

      training: {
        status:
          sub?.interview.status === "SCHEDULED" &&
          sub?.interview.clearStatus === "CLEARED"
            ? "SELECTED"
            : "NOT_SELECTED",
      },

      amount: p.amount,
      status: p.status,

      createdAt: p.createdAt,
    };
  });

  res.json(formatted);
};


