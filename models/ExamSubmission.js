const mongoose = require("mongoose");

const examSubmissionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    batch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Batch",
      required: true,
    },

    batchName: String,

    applicationId: {
      type: String,
      unique: true,
    },

    totalQuestions: Number,
    attemptedQuestions: Number,

    answerSheet: [
      {
        questionId: mongoose.Schema.Types.ObjectId,
        question: String,
        correctAnswer: String,
        userAnswer: String,
        isCorrect: Boolean,
      },
    ],

    interview: {
  status: {
    type: String,
    enum: ["PROCESSING", "SCHEDULED", "NOT_SCHEDULED"],
    default: "PROCESSING",
  },
  date: Date,
  time: String,
  link: String,
  clearStatus: {
        type: String,
        enum: ["PENDING", "CLEARED", "NOT_CLEARED"],
        default: "PENDING",
      },
},

  },
  { timestamps: true }
);

module.exports = mongoose.model("ExamSubmission", examSubmissionSchema);
