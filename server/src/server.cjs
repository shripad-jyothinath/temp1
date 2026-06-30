const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { initDb } = require("./db.cjs");
const { getProfileDetails } = require("./controllers/profileController.cjs");
const { signup, login } = require("./controllers/authController.cjs");
const { authenticateToken } = require("./middleware/authMiddleware.cjs");
const { 
  getCampaignList, 
  addInfluencerToCampaign, 
  removeInfluencerFromCampaign 
} = require("./controllers/campaignController.cjs");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Public Influencer profile endpoints
app.get("/api/profiles/:username", getProfileDetails);

// Authentication endpoints
app.post("/api/auth/signup", signup);
app.post("/api/auth/login", login);

// Secured Campaign selections endpoints
app.get("/api/campaign", authenticateToken, getCampaignList);
app.post("/api/campaign/add", authenticateToken, addInfluencerToCampaign);
app.delete("/api/campaign/remove/:user_id", authenticateToken, removeInfluencerFromCampaign);

// Server health checks
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    database: "SQLITE"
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
