require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/admin/auth", require("./routes/adminAuthRoutes"));
app.use("/api", require("./routes/batchQuestionRoutes"));
app.use("/api", require("./routes/durationRoutes"));
app.use("/api", require("./routes/examSubmissionRoutes"));
app.use("/api", require("./routes/resultConfigRoutes"));
app.use("/api/payment", require("./routes/paymentRoutes"));
app.use("/api", require("./routes/stContactRoutes"));


module.exports = app;
