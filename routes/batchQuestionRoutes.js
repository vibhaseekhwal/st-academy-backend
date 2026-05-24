const express = require("express");
const router = express.Router();

const adminAuth = require("../middleware/adminAuth");
const userAuth = require("../middleware/userAuth");

const controller = require("../controllers/batchQuestionController");

/* ===================== BATCH ===================== */

// admin
router.post("/admin/batches", adminAuth, controller.createBatch);
router.get("/admin/batches", adminAuth, controller.getAllBatches);
router.put("/admin/batches/:id", adminAuth, controller.updateBatch);
router.delete("/admin/batches/:id", adminAuth, controller.deleteBatch);

// user
router.get("/user/batches", userAuth, controller.getActiveBatches);

/* ===================== QUESTIONS ===================== */

// admin
router.post("/admin/questions", adminAuth, controller.addQuestion);
router.put("/admin/questions/:id", adminAuth, controller.updateQuestion);
router.get(
  "/admin/questions/:batchId",
  adminAuth,
  controller.getAllQuestionsByBatch
);

// admin
router.delete(
  "/admin/questions/:id",
  adminAuth,
  controller.deleteQuestion
);


// user
router.get(
  "/user/questions/:batchId",
  userAuth,
  controller.getActiveQuestionsByBatch
);

module.exports = router;
