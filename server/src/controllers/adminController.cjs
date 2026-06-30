const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
const { getDb } = require("../db.cjs");
const { JWT_SECRET } = require("../middleware/authMiddleware.cjs");

// Resolves the absolute path to the .env file in the server root
const envPath = path.resolve(process.cwd(), ".env");

/**
 * Validates admin logins. Both username and password inputs are matched using bcrypt.
 */
async function adminLogin(req, res) {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: "Username and password are required." });
  }

  try {
    const db = await getDb();
    const admin = await db.get("SELECT * FROM admins LIMIT 1");

    if (!admin) {
      return res.status(500).json({ success: false, message: "Admin account has not been initialized." });
    }

    // Compare both username and password via bcryptjs
    const userMatch = await bcrypt.compare(username.toLowerCase(), admin.hashed_username);
    const passMatch = await bcrypt.compare(password, admin.hashed_password);

    if (!userMatch || !passMatch) {
      return res.status(401).json({ success: false, message: "Invalid admin credentials." });
    }

    // Issue JWT with admin claims
    const token = jwt.sign(
      { username: "admin", isAdmin: true },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      success: true,
      message: "Admin authentication successful.",
      username: "admin",
      token,
    });
  } catch (error) {
    console.error("[Admin Controller] Login execution error:", error);
    return res.status(500).json({ success: false, message: "Internal server error during login." });
  }
}

/**
 * Changes the admin password and saves the new hash inside the database.
 */
async function changeAdminPassword(req, res) {
  const { newPassword } = req.body;

  if (!newPassword || newPassword.length < 4) {
    return res.status(400).json({ success: false, message: "Password must be at least 4 characters." });
  }

  try {
    const db = await getDb();
    const admin = await db.get("SELECT * FROM admins LIMIT 1");

    if (!admin) {
      return res.status(404).json({ success: false, message: "Admin record not found." });
    }

    // Re-hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // Save changes
    await db.run(
      "UPDATE admins SET hashed_password = ? WHERE id = ?",
      [hashedNewPassword, admin.id]
    );

    return res.status(200).json({
      success: true,
      message: "Admin password updated successfully.",
    });
  } catch (error) {
    console.error("[Admin Controller] Password update error:", error);
    return res.status(500).json({ success: false, message: "Failed to update admin credentials." });
  }
}

/**
 * Reads the server .env configuration file and returns its content.
 */
async function getEnvFile(req, res) {
  try {
    let content = "";
    if (fs.existsSync(envPath)) {
      content = await fs.promises.readFile(envPath, "utf-8");
    }
    return res.status(200).json({
      success: true,
      content,
    });
  } catch (error) {
    console.error("[Admin Controller] Read env error:", error);
    return res.status(500).json({ success: false, message: "Failed to read server .env config." });
  }
}

/**
 * Writes updated environment variables back to the .env file and reloads dotenv.
 */
async function updateEnvFile(req, res) {
  const { content } = req.body;

  if (content === undefined) {
    return res.status(400).json({ success: false, message: "Missing content parameter." });
  }

  try {
    await fs.promises.writeFile(envPath, content, "utf-8");

    // Dynamic reload of dotenv parameters in active memory
    dotenv.config();

    return res.status(200).json({
      success: true,
      message: "Server environment variables saved and reloaded successfully.",
    });
  } catch (error) {
    console.error("[Admin Controller] Save env error:", error);
    return res.status(500).json({ success: false, message: "Failed to save server .env configuration." });
  }
}

module.exports = {
  adminLogin,
  changeAdminPassword,
  getEnvFile,
  updateEnvFile,
};
