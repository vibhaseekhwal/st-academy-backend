const mongoose = require("mongoose");

const durationSchema = new mongoose.Schema(
  {
    duration: {
      type: Number, // minutes
      required: true,
      min: 1,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Duration", durationSchema);
