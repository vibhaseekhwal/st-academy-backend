const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },

    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true, unique: true },

    password: { type: String, required: true },

    age: { type: Number, required: true },
    education: {
      type: String,
      enum: ["12th Pass", "Graduate", "Post Graduate", "Other"],
      required: true,
    },
    city: { type: String, required: true },

    whySales: { type: String, required: true },

    availability: {
      type: String,
      enum: ["yes", "no"],
      required: true,
    },

    // application / progress
    applicationStatus: {
      type: String,
      enum: ["APPLIED", "EXAM", "INTERVIEW", "SELECTED", "REJECTED"],
      default: "APPLIED",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
