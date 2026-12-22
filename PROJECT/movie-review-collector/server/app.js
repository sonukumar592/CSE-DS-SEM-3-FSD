const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const fs = require("fs");
const mongoose = require("mongoose");
const { isPlaceholder, mongoUri } = require("./config/db");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    database: isPlaceholder(mongoUri())
      ? "not configured — set MONGODB_URI in server/.env"
      : mongoose.connection.readyState === 1
        ? "connected"
        : "connecting",
  });
});

app.use("/api", (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      error: "Database not connected. Paste your MongoDB connection string as MONGODB_URI in server/.env and restart the server.",
    });
  }
  next();
});

app.use("/api/auth", require("./routes/auth"));
app.use("/api/movies", require("./routes/movies"));
app.use("/api/users", require("./routes/users"));

const clientDist = path.join(__dirname, "..", "client", "dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^(?!\/api|\/uploads).*/, (req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

app.use((err, req, res, next) => {
  res.status(400).json({ error: err.message || "Something went wrong." });
});

module.exports = app;
