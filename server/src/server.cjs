const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { initDb } = require("./db.cjs");
const { getProfileDetails } = require("./controllers/profileController.cjs");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Cached endpoint resolving profile details
app.get("/api/profiles/:username", getProfileDetails);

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
