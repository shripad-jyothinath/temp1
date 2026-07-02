const jwt = require("jsonwebtoken");
const { getJwtSecret } = require("./authMiddleware.cjs");

/**
 * Checks for a valid JWT Bearer token and validates that decodedUser.isAdmin is true.
 */
function authenticateAdminToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Access denied. Admin token is missing."
    });
  }

  jwt.verify(token, getJwtSecret(), (err, decodedUser) => {
    if (err) {
      return res.status(403).json({
        success: false,
        message: "Session expired or invalid admin token."
      });
    }

    if (!decodedUser || !decodedUser.isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin credentials required."
      });
    }

    req.user = decodedUser;
    next();
  });
}

module.exports = {
  authenticateAdminToken,
};
