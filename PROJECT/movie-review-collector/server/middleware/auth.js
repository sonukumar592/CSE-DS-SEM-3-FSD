const jwt = require("jsonwebtoken");
const User = require("../models/User");

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), name: user.name, email: user.email },
    process.env.JWT_SECRET || "change-this-secret-in-server-env",
    { expiresIn: "7d" }
  );
}

async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: "Please sign in first." });
    const payload = jwt.verify(token, process.env.JWT_SECRET || "change-this-secret-in-server-env");
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ error: "Account not found. Please sign in again." });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: "Session expired. Please sign in again." });
  }
}

module.exports = { requireAuth, signToken };
