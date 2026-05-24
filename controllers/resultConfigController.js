const ResultConfig = require("../models/ResultConfig");
const Batch = require("../models/Batch");
const ExamSubmission = require("../models/ExamSubmission");
const User = require("../models/User");

/* ===============================
   ADMIN: ADD / UPDATE RESULT CONFIG
=============================== */
exports.upsertResultConfig = async (req, res) => {
  const { batchId, resultDate, fees, isResultLive } = req.body;

  const batch = await Batch.findById(batchId);
  if (!batch) {
    return res.status(404).json({ message: "Batch not found" });
  }

  const config = await ResultConfig.findOneAndUpdate(
    { batch: batchId },
    {
      batch: batchId,
      resultDate,
      fees,
      ...(isResultLive !== undefined && { isResultLive }),
    },
    { upsert: true, new: true }
  );

  res.json({
    message: "Result config saved successfully",
    config,
  });
};

exports.getResultByBatch = async (req, res) => {
  const { batchId } = req.params;

  const config = await ResultConfig.findOne({ batch: batchId })
    .populate("batch", "name startDate");

  if (!config) {
    return res.status(404).json({
      message: "Result config not found for this batch",
    });
  }

  res.json({
    batchId: config.batch._id,
    batchName: config.batch.name,
    startDate: config.batch.startDate,
    resultDate: config.resultDate,
    fees: config.fees,
    isResultLive: config.isResultLive,
  });
};

/* ===============================
   GET ALL RESULT CONFIGS
=============================== */
exports.getAllResultConfigs = async (req, res) => {
  const configs = await ResultConfig.find()
    .populate("batch", "name startDate")
    .sort({ createdAt: -1 });

  res.json(
    configs.map(c => ({
      batchId: c.batch._id,
      batchName: c.batch.name,
      startDate: c.batch.startDate,
      resultDate: c.resultDate,
      fees: c.fees,
      isResultLive: c.isResultLive,
    }))
  );
};


/* ===============================
   INTERNAL FUNCTION (FORMAT RESULT)
=============================== */
const buildResultResponse = (submission, resultConfig) => {
  const correctAnswers = submission.answerSheet.filter(
    a => a.isCorrect
  ).length;

  const examPass = submission.interview.status === "SCHEDULED";

  const trainingStatus =
    examPass && submission.interview.clearStatus === "CLEARED"
      ? "SELECTED"
      : "NOT_SELECTED";

  return {
    user: {
      name: submission.user.name,
      email: submission.user.email,
      phone: submission.user.phone,
      applicationId: submission.applicationId,
    },

    exam: {
      batchName: submission.batchName,
      totalQuestions: submission.totalQuestions,
      attemptedQuestions: submission.attemptedQuestions,
      correctAnswers,
      isPass: examPass,
    },

    interview: {
      status: submission.interview.status,
      clearStatus: submission.interview.clearStatus,
    },

    training: {
      status: trainingStatus,
      fees:
        trainingStatus === "SELECTED"
          ? resultConfig?.fees ?? null
          : null,
    },
  };
};

/* ===============================
   ADMIN: GET RESULT BY BATCH
=============================== */
exports.getBatchResult = async (req, res) => {
  const { batchId } = req.params;

  const submissions = await ExamSubmission.find({ batch: batchId })
    .populate("user", "name email phone")
    .sort({ createdAt: -1 });

  const resultConfig = await ResultConfig.findOne({ batch: batchId });

  const results = submissions.map(sub =>
    buildResultResponse(sub, resultConfig)
  );

  res.json({
    batchId,
    results,
  });
};

/* ===============================
   PUBLIC RESULT (PHONE / APPLICATION ID)
   ⚠ ONLY WHEN isResultLive === true
=============================== */
exports.getPublicResult = async (req, res) => {
  const { query } = req.query; // applicationId OR phone

  if (!query) {
    return res.status(400).json({
      message: "Application ID or Phone number is required",
    });
  }

  let submission;

  const isPhone = /^[0-9]{8,15}$/.test(query); // phone detection

  /* ======================
     CASE 1: PHONE NUMBER
  ====================== */
  if (isPhone) {
    const user = await User.findOne({ phone: query });
    if (!user) {
      return res.status(404).json({ message: "Result not found" });
    }

    submission = await ExamSubmission.findOne({ user: user._id })
      .populate("user", "name email phone")
      .populate("batch", "name");
  }

  /* ======================
     CASE 2: APPLICATION ID
  ====================== */
  if (!isPhone) {
    submission = await ExamSubmission.findOne({
      applicationId: query,
    })
      .populate("user", "name email phone")
      .populate("batch", "name");
  }

  if (!submission) {
    return res.status(404).json({ message: "Result not found" });
  }

  /* ======================
     RESULT LIVE CHECK
  ====================== */
  const resultConfig = await ResultConfig.findOne({
    batch: submission.batch,
  });

  if (!resultConfig || resultConfig.isResultLive !== true) {
    return res.status(403).json({
      message: "Result not declared yet",
    });
  }

  res.json(
    buildResultResponse(submission, resultConfig)
  );
};


