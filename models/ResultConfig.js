const mongoose = require("mongoose");

const resultConfigSchema = new mongoose.Schema(
  {
    batch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Batch",
      required: true,
      unique: true, // one config per batch
    },

    resultDate: {
      type: Date,
      required: true,
    },

    fees: {
      type: Number,
      required: true,
    },

    // 👇 result declared or not
    isResultLive: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ResultConfig", resultConfigSchema);
