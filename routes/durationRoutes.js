const express = require("express");
const router = express.Router();

const adminAuth = require("../middleware/adminAuth");
const userAuth = require("../middleware/userAuth");

const {
  setDuration,
  getDuration,
} = require("../controllers/durationController");

/* ===== ADMIN ===== */
router.post("/admin/duration", adminAuth, setDuration);
router.get("/admin/duration", adminAuth, getDuration);

/* ===== USER ===== */
router.get("/user/duration", userAuth, getDuration);

module.exports = router;
