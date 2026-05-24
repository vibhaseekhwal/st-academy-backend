const User = require("../models/User");
const ExamSubmission = require("../models/ExamSubmission");
const Batch = require("../models/Batch");
const Question = require("../models/Question");
const Payment = require("../models/Payment");
const ResultConfig = require("../models/ResultConfig");

exports.getAdminOverview = async (req, res) => {
  try {
    /* ================= TOTAL COUNTS ================= */
    const totalUsers = await User.countDocuments();
    const totalBatches = await Batch.countDocuments();
    const activeBatches = await Batch.countDocuments({ isActive: true });
    const totalQuestions = await Question.countDocuments();
    const totalSubmissions = await ExamSubmission.countDocuments();
    const totalPayments = await Payment.countDocuments();

    /* ================= APPLICATION STATUS ================= */
    const statusAgg = await User.aggregate([
      { $group: { _id: "$applicationStatus", count: { $sum: 1 } } }
    ]);

    const applicationStatus = {
      APPLIED: 0,
      EXAM: 0,
      INTERVIEW: 0,
      SELECTED: 0,
      REJECTED: 0,
    };

    statusAgg.forEach(s => {
      applicationStatus[s._id] = s.count;
    });

    /* ================= INTERVIEW STATS ================= */
    const interviewStats = await ExamSubmission.aggregate([
      {
        $group: {
          _id: "$interview.status",
          count: { $sum: 1 },
        },
      },
    ]);

    const interview = {
      PROCESSING: 0,
      SCHEDULED: 0,
      NOT_SCHEDULED: 0,
    };

    interviewStats.forEach(i => {
      interview[i._id] = i.count;
    });

    /* ================= CLEAR STATUS ================= */
    const clearStats = await ExamSubmission.aggregate([
      {
        $group: {
          _id: "$interview.clearStatus",
          count: { $sum: 1 },
        },
      },
    ]);

    const interviewClear = {
      PENDING: 0,
      CLEARED: 0,
      NOT_CLEARED: 0,
    };

    clearStats.forEach(c => {
      interviewClear[c._id] = c.count;
    });

    /* ================= PAYMENT STATS ================= */
    const paymentAgg = await Payment.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          amount: { $sum: "$amount" },
        },
      },
    ]);

    const payments = {
      PENDING: { count: 0, amount: 0 },
      PAID: { count: 0, amount: 0 },
      FAILED: { count: 0, amount: 0 },
    };

    paymentAgg.forEach(p => {
      payments[p._id] = { count: p.count, amount: p.amount };
    });

    /* ================= MONTHLY CHART DATA ================= */
    const monthlyUsers = await User.aggregate([
      {
        $group: {
          _id: { $month: "$createdAt" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id": 1 } },
    ]);

    const monthlyExams = await ExamSubmission.aggregate([
      {
        $group: {
          _id: { $month: "$createdAt" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id": 1 } },
    ]);

    const monthlyRevenue = await Payment.aggregate([
      { $match: { status: "PAID" } },
      {
        $group: {
          _id: { $month: "$createdAt" },
          amount: { $sum: "$amount" },
        },
      },
      { $sort: { "_id": 1 } },
    ]);

    /* ================= BATCH WISE STATS ================= */
    const batchStats = await ExamSubmission.aggregate([
      {
        $group: {
          _id: "$batch",
          submissions: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "batches",
          localField: "_id",
          foreignField: "_id",
          as: "batch",
        },
      },
      { $unwind: "$batch" },
      {
        $project: {
          batchId: "$batch._id",
          batchName: "$batch.name",
          submissions: 1,
        },
      },
    ]);

    /* ================= RESPONSE ================= */
    res.json({
      totals: {
        users: totalUsers,
        batches: totalBatches,
        activeBatches,
        questions: totalQuestions,
        submissions: totalSubmissions,
        payments: totalPayments,
      },

      applicationStatus,
      interview,
      interviewClear,
      payments,

      charts: {
        monthlyUsers,
        monthlyExams,
        monthlyRevenue,
      },

      batchStats,
    });
  } catch (err) {
    console.error("Overview error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
