const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config");

// Express middleware for REST endpoints
function verifyJWT(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).send("No token provided");
  const parts = header.split(" ");
  if (parts.length !== 2) return res.status(401).send("Invalid auth header");
  const token = parts[1];
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).send("Invalid token");
    req.user = user; // { id, username }
    next();
  });
}

module.exports = verifyJWT;
