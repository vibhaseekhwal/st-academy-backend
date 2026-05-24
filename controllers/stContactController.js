const StContact = require("../models/StContact");

/* ===============================
   POST: CONTACT US (PUBLIC)
=============================== */
exports.contactUs = async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({
      message: "All fields are required ❌",
    });
  }

  try {
    let existing = await StContact.findOne({ email });

    if (existing) {
      // new message add on top
      existing.messages.unshift({ message });
      await existing.save();

      return res.status(200).json({
        message: "Message added to existing contact ✅",
        contact: existing,
      });
    } else {
      const newContact = await StContact.create({
        name,
        email,
        subject,
        messages: [{ message }],
      });

      return res.status(201).json({
        message: "Contact created successfully ✅",
        contact: newContact,
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server error",
      error: err.message,
    });
  }
};

/* ===============================
   GET ALL CONTACTS (ADMIN)
=============================== */
exports.getAllContacts = async (req, res) => {
  try {
    const contacts = await StContact.find().sort({ createdAt: -1 });
    res.status(200).json(contacts);
  } catch (err) {
    res.status(500).json({
      message: "Server error",
      error: err.message,
    });
  }
};

/* ===============================
   DELETE CONTACT (ADMIN)
=============================== */
exports.deleteContact = async (req, res) => {
  try {
    const contact = await StContact.findByIdAndDelete(req.params.id);

    if (!contact) {
      return res.status(404).json({
        message: "Contact not found ❌",
      });
    }

    res.status(200).json({
      message: "Contact deleted successfully ✅",
    });
  } catch (err) {
    res.status(500).json({
      message: "Server error",
      error: err.message,
    });
  }
};
