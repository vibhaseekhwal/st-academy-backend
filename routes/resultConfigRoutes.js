const express = require("express");
const router = express.Router();

const adminAuth = require("../middleware/adminAuth");

const {
  upsertResultConfig,
  getResultByBatch,
  getAllResultConfigs,
  getBatchResult,
  getPublicResult
} = require("../controllers/resultConfigController");

/* ADMIN */
router.post("/admin/result-config", adminAuth, upsertResultConfig);
router.get("/result-config", getAllResultConfigs);

/* USER / PUBLIC */
router.get("/admin/result-config/:batchId", adminAuth, getResultByBatch);

/* ADMIN */
router.get("/admin/result/batch/:batchId", adminAuth, getBatchResult );

/* PUBLIC */
router.get("/result", getPublicResult);

module.exports = router;
