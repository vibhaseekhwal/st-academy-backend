require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("./models/Admin");

async function createAdmin() {
  try {
    // 1️⃣ connect DB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected");

    // 2️⃣ check existing admin
    const exists = await Admin.findOne({
      email: "admin@stacademy.com",
    });

    if (exists) {
      console.log("⚠️ Admin already exists");
      process.exit(0);
    }

    // 3️⃣ hash password
    const hashedPassword = await bcrypt.hash("Admin@123", 10);

    // 4️⃣ create admin
    await Admin.create({
      email: "admin@stacademy.com",
      password: hashedPassword,
    });

    console.log("🎉 Admin created successfully");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error creating admin:", err.message);
    process.exit(1);
  }
}

createAdmin();
