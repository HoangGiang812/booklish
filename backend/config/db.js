const mongoose = require('mongoose');

module.exports = async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI, { autoIndex: true });
    console.log("✅ MongoDB connected:", process.env.MONGO_URI);
  } catch (err) {
    console.error("MongoDB error:", err);
    process.exit(1);
  }
};
