const Duration = require("../models/Duration");

/* ===============================
   ADMIN: ADD / UPDATE DURATION
   =============================== */
exports.setDuration = async (req, res) => {
  const { duration } = req.body;

  if (!duration || duration <= 0) {
    return res.status(400).json({ message: "Duration must be a positive number" });
  }

  let record = await Duration.findOne();

  if (record) {
    record.duration = duration;
    await record.save();
  } else {
    record = await Duration.create({ duration });
  }

  // YEH LINE ADD KAR DE – frontend ko clear response milega
  res.json({ duration: record.duration, message: "Duration saved successfully" });
};

/* ===============================
   GET DURATION (ADMIN / USER)
   =============================== */
exports.getDuration = async (req, res) => {
  const record = await Duration.findOne();

  if (!record) {
    return res.json({
      duration: null,
      message: "Duration not set yet",
    });
  }

  res.json({
    duration: record.duration,
  });
};
