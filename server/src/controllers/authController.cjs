const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { getDb } = require("../db.cjs");
const { getJwtSecret } = require("../middleware/authMiddleware.cjs");

/**
 * Handles new user signups. Hashes password and returns a JWT credentials payload.
 */
async function signup(req, res) {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: "Username and password are required." });
  }

  const cleanUsername = username.trim().toLowerCase();

  const usernameRegex = /^[a-zA-Z0-9_]+$/;
  if (!usernameRegex.test(cleanUsername)) {
    return res.status(400).json({
      success: false,
      message: "Username can only contain alphanumeric characters and underscores."
    });
  }

  if (cleanUsername.length < 3 || password.length < 8) {
    return res.status(400).json({
      success: false,
      message: "Username must be at least 3 characters and password must be at least 8 characters."
    });
  }

  try {
    const db = await getDb();

    // Check if username is already taken
    const existingUser = await db.get("SELECT * FROM users WHERE username = ?", cleanUsername);
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Username is already taken." });
    }

    // Hash password securely using bcryptjs
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user row
    await db.run("INSERT INTO users (username, password) VALUES (?, ?)", [cleanUsername, hashedPassword]);

    // Issue JWT access token
    const token = jwt.sign({ username: cleanUsername }, getJwtSecret(), { expiresIn: "7d" });

    return res.status(201).json({
      success: true,
      message: "Signup successful.",
      username: cleanUsername,
      token,
    });
  } catch (error) {
    console.error("[Auth] Signup transaction error:", error);
    return res.status(500).json({ success: false, message: "Registration failed." });
  }
}

/**
 * Handles existing user logins. Validates password hashes and issues JWT token credentials.
 */
async function login(req, res) {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: "Username and password are required." });
  }

  const cleanUsername = username.trim().toLowerCase();

  try {
    const db = await getDb();

    // Search user record
    const user = await db.get("SELECT * FROM users WHERE username = ?", cleanUsername);
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials." });
    }

    // Validate password hashes
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials." });
    }

    // Issue JWT access token
    const token = jwt.sign({ username: cleanUsername }, getJwtSecret(), { expiresIn: "7d" });

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      username: cleanUsername,
      token,
    });
  } catch (error) {
    console.error("[Auth] Login transaction error:", error);
    return res.status(500).json({ success: false, message: "Login transaction failed." });
  }
}

module.exports = {
  signup,
  login,
};
