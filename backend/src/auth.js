const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "dev-attendance-secret";

function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      name: user.name,
      username: user.username
    },
    JWT_SECRET,
    {
      expiresIn: "12h"
    }
  );
}

function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Missing bearer token" });
  }

  try {
    req.user = verifyToken(token);
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

function socketAuth(socket, next) {
  const token = socket.handshake.auth?.token || socket.handshake.query?.token;

  if (!token) {
    return next(new Error("Unauthorized"));
  }

  try {
    socket.user = verifyToken(token);
    return next();
  } catch (error) {
    return next(new Error("Unauthorized"));
  }
}

module.exports = {
  authMiddleware,
  signToken,
  socketAuth
};
