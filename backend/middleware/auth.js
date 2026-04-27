const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "chatapp_secret_key_change_in_prod";

/**
 * Express middleware – verifies the Authorization: Bearer <token> header.
 * Attaches decoded user payload to req.user on success.
 */
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or invalid token" });
  }

  const token = authHeader.slice(7);
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: "Token expired or invalid" });
  }
}

/**
 * Verify a token without Express middleware context (used by Socket.io handshake).
 */
function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

/**
 * Sign a new JWT for a user.
 */
function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

module.exports = { authenticate, verifyToken, signToken };
