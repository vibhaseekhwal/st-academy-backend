const ExamSubmission = require("../models/ExamSubmission");
const Question = require("../models/Question");
const Batch = require("../models/Batch");
const User = require("../models/User");
const { sendExamSubmitMail } = require("../emails/examSubmitEmail");
const { sendInterviewScheduledMail } = require("../emails/interviewScheduledEmail");
const { sendInterviewNotScheduledMail } = require("../emails/interviewNotScheduledEmail");
const crypto = require("crypto");

exports.submitExam = async (req, res) => {
  const userId = req.user.id;

  const {
    batchId,
    totalQuestions,
    attemptedQuestions,
    answers,
  } = req.body;

  const user = await User.findById(userId);
  const batch = await Batch.findById(batchId);

  if (!batch) {
    return res.status(404).json({ message: "Batch not found" });
  }

  // 🔥 REMOVE OLD EXAM (ANY BATCH)
  await ExamSubmission.deleteMany({ user: userId });

  // fetch attempted questions
  const questionIds = answers.map(a => a.questionId);
  const questions = await Question.find({ _id: { $in: questionIds } });

  const answerSheet = [];
  let correctCount = 0;

  questions.forEach(q => {
    const userAnswer = answers.find(
      a => String(a.questionId) === String(q._id)
    )?.userAnswer;

    if (userAnswer !== undefined) {
      const isCorrect = q.correctAnswer === userAnswer;
      if (isCorrect) correctCount++;

      answerSheet.push({
        questionId: q._id,
        question: q.question,
        correctAnswer: q.correctAnswer,
        userAnswer,
        isCorrect,
      });
    }
  });

  const applicationId =
    "ST-" +
    batch.name.replace(/\s+/g, "").toUpperCase() +
    "-" +
    crypto.randomBytes(3).toString("hex").toUpperCase();

  const submission = await ExamSubmission.create({
    user: userId,
    batch: batchId,
    batchName: batch.name,
    applicationId,
    totalQuestions,
    attemptedQuestions,
    answerSheet,
  });

  user.applicationStatus = "EXAM";
  await user.save();

await sendExamSubmitMail({
  to: user.email,
  name: user.name,
  applicationId,
  batchName: batch.name,
});



  res.json({
    message: "Exam submitted successfully",
    applicationId,
    score: {
      totalQuestions,
      attemptedQuestions,
      correctAnswers: correctCount,
    },
  });
};

exports.updateInterview = async (req, res) => {
  const { id } = req.params;
  const { status, date, time, link } = req.body;

  const submission = await ExamSubmission.findById(id).populate("user");

  if (!submission) {
    return res.status(404).json({ message: "Submission not found" });
  }

  submission.interview.status = status;

  if (status === "SCHEDULED") {
    submission.interview.date = date;
    submission.interview.time = time;
    submission.interview.link = link;

    await User.findByIdAndUpdate(submission.user._id, {
      applicationStatus: "INTERVIEW",
    });

    await sendInterviewScheduledMail({
      to: submission.user.email,
      name: submission.user.name,
      date,
      time,
      link,
    });
  }

  if (status === "NOT_SCHEDULED") {
    submission.interview.date = null;
    submission.interview.time = null;
    submission.interview.link = null;

    await sendInterviewNotScheduledMail({
      to: submission.user.email,
      name: submission.user.name,
    });
  }

  await submission.save();

  res.json({
    message: "Interview status updated successfully",
    submission,
  });
};

exports.updateInterviewClearStatus = async (req, res) => {
  const { id } = req.params; // submissionId
  const { clearStatus } = req.body;

  if (!["CLEARED", "NOT_CLEARED"].includes(clearStatus)) {
    return res.status(400).json({
      message: "Invalid clear status",
    });
  }

  const submission = await ExamSubmission.findById(id).populate("user");

  if (!submission) {
    return res.status(404).json({
      message: "Submission not found",
    });
  }

  // ❗ interview scheduled hona chahiye
  if (submission.interview.status !== "SCHEDULED") {
    return res.status(400).json({
      message: "Interview is not scheduled yet",
    });
  }

  submission.interview.clearStatus = clearStatus;

  // user ka application status bhi sync rakhenge
  if (clearStatus === "CLEARED") {
    submission.user.applicationStatus = "SELECTED";
  }

  if (clearStatus === "NOT_CLEARED") {
    submission.user.applicationStatus = "REJECTED";
  }

  await submission.user.save();
  await submission.save();

  res.json({
    message: "Interview clear status updated successfully",
    interview: submission.interview,
  });
};


exports.getBatchSubmissions = async (req, res) => {
  const { batchId } = req.params;

  const submissions = await ExamSubmission.find({ batch: batchId })
    .populate("user", "name email phone applicationStatus")
    .sort({ createdAt: -1 });

  const formatted = submissions.map(sub => {
    const correctAnswers = sub.answerSheet.filter(
      a => a.isCorrect
    ).length;

    return {
      _id: sub._id,
      applicationId: sub.applicationId,

      user: sub.user,

      batch: {
        id: sub.batch,
        name: sub.batchName,
      },

      score: {
        totalQuestions: sub.totalQuestions,
        attemptedQuestions: sub.attemptedQuestions,
        correctAnswers,
      },

      interview: sub.interview,

      // ✅ FULL ANSWER SHEET FOR ADMIN
      answerSheet: sub.answerSheet,

      createdAt: sub.createdAt,
    };
  });

  res.json(formatted);
};



exports.getUserResult = async (req, res) => {
  const userId = req.user.id;

  const submission = await ExamSubmission.findOne({ user: userId });

  if (!submission) {
    return res.status(404).json({ message: "Result not found" });
  }

  const correctAnswers = submission.answerSheet.filter(
    a => a.isCorrect
  ).length;

  res.json({
    applicationId: submission.applicationId,
    batch: {
      id: submission.batch,
      name: submission.batchName,
    },
    score: {
      totalQuestions: submission.totalQuestions,
      attemptedQuestions: submission.attemptedQuestions,
      correctAnswers,
    },
    interview: submission.interview,
  });
};

exports.getAdminResult = async (req, res) => {
  const { id } = req.params; // submissionId

  const submission = await ExamSubmission.findById(id)
    .populate("user", "name email phone")
    .populate("batch", "name startDate");

  if (!submission) {
    return res.status(404).json({ message: "Submission not found" });
  }

  const correctAnswers = submission.answerSheet.filter(
    a => a.isCorrect
  ).length;

  res.json({
    submissionId: submission._id,
    applicationId: submission.applicationId,
    user: submission.user,
    batch: submission.batch,
    score: {
      totalQuestions: submission.totalQuestions,
      attemptedQuestions: submission.attemptedQuestions,
      correctAnswers,
    },
    interview: submission.interview,
    answerSheet: submission.answerSheet,
  });
};