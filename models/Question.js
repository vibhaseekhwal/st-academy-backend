const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    batch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Batch",
      required: true,
    },

    question: { type: String, required: true },

    options: {
      type: [String],
      validate: [arr => arr.length === 4, "Exactly 4 options required"],
    },

    // 👇 correct answer VALUE (not index)
    correctAnswer: { type: String, required: true },

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Question", questionSchema);
