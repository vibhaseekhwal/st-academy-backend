const express = require("express");
const router = express.Router();

const {
  contactUs,
  getAllContacts,
  deleteContact,
} = require("../controllers/stContactController");

const adminAuth = require("../middleware/adminAuth");

// public
router.post("/contact", contactUs);

// admin protected
router.get("/contact", adminAuth, getAllContacts);
router.delete("/contact/:id", adminAuth, deleteContact);

module.exports = router;
