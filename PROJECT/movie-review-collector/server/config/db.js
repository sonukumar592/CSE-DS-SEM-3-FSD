const mongoose = require("mongoose");

function mongoUri() {
  return (process.env.MONGODB_URI || "").trim();
}

function isPlaceholder(uri) {
  return !uri || uri.includes("<username>") || uri.includes("<password>") || uri.includes("<cluster>");
}

async function connectDB() {
  const uri = mongoUri();
  if (isPlaceholder(uri)) {
    console.warn("⚠️  MONGODB_URI is not set yet.");
    return false;
  }
  await mongoose.connect(uri);
  console.log("✅ Connected to MongoDB");
  return true;
}

module.exports = { connectDB, isPlaceholder, mongoUri };
