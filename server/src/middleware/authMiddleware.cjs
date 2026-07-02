const jwt = require("jsonwebtoken");

function getJwtSecret() {
  return process.env.JWT_SECRET || "wobb_fallback_jwt_secret_key";
}

/**
 * Express middleware that checks the Authorization header for a valid Bearer JWT.
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Access denied. Authentication token is missing."
    });
  }

  jwt.verify(token, getJwtSecret(), (err, decodedUser) => {
    if (err) {
      return res.status(403).json({
        success: false,
        message: "Session expired or invalid token."
      });
    }
    req.user = decodedUser;
    next();
  });
}

module.exports = {
  authenticateToken,
  getJwtSecret,
};
