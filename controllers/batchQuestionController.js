const Batch = require("../models/Batch");
const Question = require("../models/Question");

/* ======================================================
   BATCH APIs
====================================================== */

/* ADMIN: CREATE BATCH */
exports.createBatch = async (req, res) => {
  const { name, startDate, isActive } = req.body;

  const batch = await Batch.create({
    name,
    startDate,
    isActive: isActive !== undefined ? isActive : true,
  });

  res.status(201).json({ message: "Batch created", batch });
};



/* ADMIN: GET ALL BATCHES (ACTIVE + INACTIVE) */
exports.getAllBatches = async (req, res) => {
  const batches = await Batch.find().sort({ createdAt: -1 });
  res.json(batches);
};

/* USER: GET ACTIVE BATCHES ONLY */
exports.getActiveBatches = async (req, res) => {
  const batches = await Batch.find({ isActive: true }).select(
    "name startDate"
  );
  res.json(batches);
};

/* ADMIN: UPDATE BATCH */
/* ADMIN: UPDATE BATCH */
exports.updateBatch = async (req, res) => {
  const { id } = req.params;
  const { name, startDate, isActive } = req.body;

  const batch = await Batch.findByIdAndUpdate(
    id,
    {
      ...(name !== undefined && { name }),
      ...(startDate !== undefined && { startDate }),
      ...(isActive !== undefined && { isActive }),
    },
    { new: true }
  );

  res.json({ message: "Batch updated", batch });
};


/* ADMIN: DELETE BATCH (CASCADE DELETE QUESTIONS) */
exports.deleteBatch = async (req, res) => {
  const { id } = req.params;

  await Question.deleteMany({ batch: id });
  await Batch.findByIdAndDelete(id);

  res.json({
    message: "Batch and related questions deleted successfully",
  });
};

/* ======================================================
   QUESTION APIs
====================================================== */

/* ADMIN: ADD QUESTION */
exports.addQuestion = async (req, res) => {
  const {
    batchId,
    question,
    options,
    correctOption, // A / B / C / D (case insensitive)
    isActive,
  } = req.body;

  // normalize option
  const optionMap = { A: 0, B: 1, C: 2, D: 3 };
  const index = optionMap[correctOption.toUpperCase()];

  if (index === undefined) {
    return res.status(400).json({ message: "Invalid correct option" });
  }

  const correctAnswer = options[index];

  const q = await Question.create({
    batch: batchId,
    question,
    options,
    correctAnswer,
    isActive,
  });

  res.status(201).json({ message: "Question added", question: q });
};

/* ADMIN: UPDATE QUESTION */

exports.updateQuestion = async (req, res) => {
  const { id } = req.params;
  const { question, options, correctOption, isActive } = req.body;

  const updateData = {};

  if (question !== undefined) updateData.question = question;
  if (isActive !== undefined) updateData.isActive = isActive;

  // agar options update ho rahi hain
  if (options !== undefined) {
    if (!Array.isArray(options) || options.length !== 4) {
      return res.status(400).json({
        message: "Options must be an array of 4 items",
      });
    }
    updateData.options = options;
  }

  // agar correct option aaya hai
  if (correctOption !== undefined) {
    const optionMap = { A: 0, B: 1, C: 2, D: 3 };
    const index = optionMap[correctOption.toUpperCase()];

    if (index === undefined) {
      return res.status(400).json({ message: "Invalid correct option" });
    }

    // ensure options exist (new ya old)
    const q = await Question.findById(id);
    const finalOptions = options || q.options;

    updateData.correctAnswer = finalOptions[index];
  }

  const updatedQuestion = await Question.findByIdAndUpdate(
    id,
    updateData,
    { new: true }
  );

  res.json({
    message: "Question updated successfully",
    question: updatedQuestion,
  });
};


/* ADMIN: GET ALL QUESTIONS BY BATCH */
exports.getAllQuestionsByBatch = async (req, res) => {
  const { batchId } = req.params;

  const questions = await Question.find({ batch: batchId });
  res.json(questions);
};

/* ADMIN: DELETE QUESTION */
exports.deleteQuestion = async (req, res) => {
  const { id } = req.params;

  const question = await Question.findById(id);
  if (!question) {
    return res.status(404).json({ message: "Question not found" });
  }

  await Question.findByIdAndDelete(id);

  res.json({
    message: "Question deleted successfully",
  });
};



/* USER: GET ACTIVE QUESTIONS BY BATCH */
exports.getActiveQuestionsByBatch = async (req, res) => {
  const { batchId } = req.params;

  const questions = await Question.find({
    batch: batchId,
    isActive: true,
  }).select("-correctAnswer");

  res.json(questions);
};
