const express = require("express");
const router = express.Router();

const userAuth = require("../middleware/userAuth");
const adminAuth = require("../middleware/adminAuth");

const {
  submitExam,
  updateInterview,
  getUserResult,
  getAdminResult,
  getBatchSubmissions,
  updateInterviewClearStatus,
} = require("../controllers/examSubmissionController");

/* USER */
router.post("/user/exam-submit", userAuth, submitExam);
router.get("/user/interview", userAuth, getUserResult);

/* ADMIN */
router.get("/admin/result/:id", adminAuth, getAdminResult);
router.put("/admin/interview/:id", adminAuth, updateInterview);
router.put("/admin/interview-clear/:id", adminAuth, updateInterviewClearStatus);
router.get("/admin/batch/:batchId/submissions", adminAuth, getBatchSubmissions);


module.exports = router;
