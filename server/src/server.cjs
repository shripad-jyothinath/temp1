const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const dotenv = require("dotenv");
const { initDb } = require("./db.cjs");
const { getProfileDetails, searchCachedProfiles } = require("./controllers/profileController.cjs");
const { signup, login } = require("./controllers/authController.cjs");
const { authenticateToken } = require("./middleware/authMiddleware.cjs");
const { authenticateAdminToken } = require("./middleware/adminMiddleware.cjs");
const { 
  adminLogin, 
  changeAdminPassword, 
  getEnvFile, 
  updateEnvFile 
} = require("./controllers/adminController.cjs");
const { 
  getCampaignList, 
  addInfluencerToCampaign, 
  removeInfluencerFromCampaign 
} = require("./controllers/campaignController.cjs");

dotenv.config();

// Enforce strong JWT secret key validation in production
if (process.env.NODE_ENV === "production" && (!process.env.JWT_SECRET || process.env.JWT_SECRET === "wobb_fallback_jwt_secret_key")) {
  console.error("FATAL: A custom, cryptographically secure JWT_SECRET environment variable is required in production!");
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;

// Apply Helmet security headers
app.use(helmet());

// Dynamic CORS configuration based on deployment environment
const allowedOrigins = process.env.NODE_ENV === "production"
  ? [process.env.FRONTEND_URL || ""]
  : ["http://localhost:5173", "http://localhost:5174"];

app.use(cors({
  origin: (origin, callback) => {
    // Allow server-to-server requests or matching origins
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("CORS validation failed: Origin not allowed"));
    }
  },
  credentials: true
}));

app.use(express.json());

// API Rate Limiting to prevent brute-force attacks on auth routes
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes window
  max: 20, // max 20 auth attempts per IP per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login/signup attempts. Please try again in 15 minutes."
  }
});

// Apply rate limiter specifically to authentication endpoints
app.use("/api/auth", authRateLimiter);
app.use("/api/admin/login", authRateLimiter);

// Public Influencer profile endpoints
app.get("/api/profiles/:username", getProfileDetails);

// Cache search endpoint (queries local database first)
app.get("/api/search", searchCachedProfiles);

// Authentication endpoints
app.post("/api/auth/signup", signup);
app.post("/api/auth/login", login);

// Admin-specific endpoints
app.post("/api/admin/login", adminLogin);
app.post("/api/admin/change-password", authenticateAdminToken, changeAdminPassword);
app.get("/api/admin/env", authenticateAdminToken, getEnvFile);
app.post("/api/admin/env", authenticateAdminToken, updateEnvFile);

// Secured Campaign selections endpoints
app.get("/api/campaign", authenticateToken, getCampaignList);
app.post("/api/campaign/add", authenticateToken, addInfluencerToCampaign);
app.delete("/api/campaign/remove/:user_id", authenticateToken, removeInfluencerFromCampaign);

// Server health checks
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    database: "SQLITE",
    environment: process.env.NODE_ENV || "development"
  });
});

// Initialize SQLite database and start Express server
initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[Express] Backend server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("[SQLite] Initialization failure:", err);
    process.exit(1);
  });
