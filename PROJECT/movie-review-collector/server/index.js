const app = require("./app");
const { connectDB } = require("./config/db");

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    const connected = await connectDB();
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err.message);
  }
  app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
})();
