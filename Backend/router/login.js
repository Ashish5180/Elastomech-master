import express from "express";
import crypto from "node:crypto";

// Sign an RFC 7519 HS256 JWT with Node's built-in crypto (avoids legacy SlowBuffer breakages on Node 25+)
const signJwt = (payload, secret, expiresInSeconds = 7 * 24 * 60 * 60) => {
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(
    JSON.stringify({ ...payload, iat: now, exp: now + expiresInSeconds })
  ).toString("base64url");
  const signature = crypto
    .createHmac("sha256", secret)
    .update(`${header}.${body}`)
    .digest("base64url");
  return `${header}.${body}.${signature}`;
};

// shortcut: env-backed static users until a MongoDB User model with bcrypt hashing is added
const getUsers = () => [
  {
    username: process.env.ADMIN_USERNAME || "admin",
    password: process.env.ADMIN_PASSWORD || "admin123",
    role: "admin",
  },
  {
    username: process.env.WORKER_USERNAME || "worker",
    password: process.env.WORKER_PASSWORD || "worker123",
    role: "worker",
  },
];

const router = express.Router();

// POST route for user login
router.post("/signin", (req, res) => {
  const { username, password, role } = req.body || {};

  if (!username || !password || !role) {
    return res.status(400).json({ message: "Username, password, and role are required" });
  }

  const secret = process.env.JWT_SECRET || (process.env.NODE_ENV === "production" ? null : "dev-elastomech-secret");
  if (!secret) {
    return res.status(500).json({ message: "Server auth configuration missing JWT_SECRET" });
  }

  const user = getUsers().find(
    (u) => u.username === username && u.password === password && u.role === role
  );

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials or role" });
  }

  const safeUser = { username: user.username, role: user.role };
  const token = signJwt(safeUser, secret);

  return res.status(200).json({
    message: "Login successful",
    token,
    user: safeUser,
  });
});

export default router;
