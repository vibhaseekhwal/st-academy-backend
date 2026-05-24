const User = require("../models/User");
const ExamSubmission = require("../models/ExamSubmission");
const ResultConfig = require("../models/ResultConfig");
const Payment = require("../models/Payment");

exports.getUserDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // latest submission
    const submission = await ExamSubmission.findOne({ user: userId })
      .populate("batch", "name");

    // 🟡 NO EXAM GIVEN
    if (!submission) {
      return res.json({
        userInfo: {
          name: user.name,
          email: user.email,
          phone: user.phone,
          applicationStatus: user.applicationStatus,
          age: user.age,
          education: user.education,
          city: user.city,
        },

        examInfo: {
          status: "PENDING",
          resultDate: "COMING_SOON",
        },

        interviewInfo: null,
        trainingInfo: null,
      });
    }

    // batch wise result config
    const resultConfig = await ResultConfig.findOne({
      batch: submission.batch,
    });

    // latest payment (if any)
    const latestPayment = await Payment.findOne({
      user: userId,
      batch: submission.batch,
    }).sort({ createdAt: -1 });

    const interview = submission.interview;

    const isSelected =
      interview.status === "SCHEDULED" &&
      interview.clearStatus === "CLEARED";

    res.json({
      userInfo: {
        name: user.name,
        email: user.email,
        phone: user.phone,
        applicationStatus: user.applicationStatus,
        age: user.age,
        education: user.education,
        city: user.city,
      },

      examInfo: {
        batchName: submission.batchName,
        applicationId: submission.applicationId,
        examDate: submission.createdAt,
        resultDate: resultConfig?.resultDate || "COMING_SOON",
        status: "SUBMITTED",
      },

      interviewInfo: {
        status: interview.status,
        date: interview.status === "SCHEDULED" ? interview.date : null,
        time: interview.status === "SCHEDULED" ? interview.time : null,
        link: interview.status === "SCHEDULED" ? interview.link : null,
        clearStatus: interview.clearStatus,
      },

      trainingInfo: {
        status: isSelected ? "SELECTED" : "NOT_SELECTED",

        feesStatus: isSelected
          ? latestPayment
            ? latestPayment.status // PAID / PENDING
            : "PENDING"
          : null,

        feesAmount: isSelected ? resultConfig?.fees ?? null : null,
      },
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
