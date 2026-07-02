const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
const { getDb } = require("../db.cjs");
const { getJwtSecret } = require("../middleware/authMiddleware.cjs");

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
    // Retrieve admin by username directly to avoid username-bcrypting DoS risks
    const admin = await db.get("SELECT * FROM admins WHERE username = ?", username.toLowerCase());

    if (!admin) {
      return res.status(401).json({ success: false, message: "Invalid admin credentials." });
    }

    const passMatch = await bcrypt.compare(password, admin.hashed_password);

    if (!passMatch) {
      return res.status(401).json({ success: false, message: "Invalid admin credentials." });
    }

    // Issue JWT with admin claims
    const token = jwt.sign(
      { username: "admin", isAdmin: true },
      getJwtSecret(),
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
 * Masks sensitive keys (like JWT_SECRET and APIFY_TOKEN) for security.
 */
async function getEnvFile(req, res) {
  try {
    let content = "";
    if (fs.existsSync(envPath)) {
      content = await fs.promises.readFile(envPath, "utf-8");
    }
    
    // Mask sensitive environment variables
    const lines = content.split("\n");
    const maskedLines = lines.map(line => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return line;
      
      const parts = line.split("=");
      if (parts.length >= 2) {
        const key = parts[0].trim();
        if (key === "JWT_SECRET" || key === "APIFY_TOKEN") {
          return `${key}=********`;
        }
      }
      return line;
    });

    return res.status(200).json({
      success: true,
      content: maskedLines.join("\n"),
    });
  } catch (error) {
    console.error("[Admin Controller] Read env error:", error);
    return res.status(500).json({ success: false, message: "Failed to read server .env config." });
  }
}

/**
 * Writes updated environment variables back to the .env file and reloads dotenv.
 * Preserves existing values for masked keys if submitted as '********'.
 */
async function updateEnvFile(req, res) {
  const { content } = req.body;

  if (content === undefined) {
    return res.status(400).json({ success: false, message: "Missing content parameter." });
  }

  try {
    let existingContent = "";
    if (fs.existsSync(envPath)) {
      existingContent = await fs.promises.readFile(envPath, "utf-8");
    }

    // Parse existing keys and values
    const existingMap = new Map();
    existingContent.split("\n").forEach(line => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return;
      const parts = line.split("=");
      if (parts.length >= 2) {
        const key = parts[0].trim();
        const value = parts.slice(1).join("=").trim();
        existingMap.set(key, value);
      }
    });

    // Parse submitted lines
    const lines = content.split("\n");
    const updatedLines = lines.map(line => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return line;
      
      const parts = line.split("=");
      if (parts.length >= 2) {
        const key = parts[0].trim();
        const value = parts.slice(1).join("=").trim();
        
        // If value is masked, restore the original value
        if (value === "********") {
          const originalValue = existingMap.get(key) || "";
          return `${key}=${originalValue}`;
        }
      }
      return line;
    });

    await fs.promises.writeFile(envPath, updatedLines.join("\n"), "utf-8");

    // Dynamic reload of dotenv parameters in active memory
    dotenv.config();

    return res.status(200).json({
      success: true,
      message: "Server environment variables saved and reloaded successfully (sensitive values preserved).",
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
