require("dotenv").config();

const http = require("http");
const cors = require("cors");
const express = require("express");
const { Server } = require("socket.io");
const { authMiddleware, signToken, socketAuth } = require("./auth");
const demoAttendanceRoutes = require("./demoAttendence");
const {
  findUserByCredentials,
  getAttendance,
  getAttendanceSummary,
  sanitizeUser,
  upsertAttendance
} = require("./data");

const app = express();
app.use("/api", demoAttendanceRoutes);
const server = http.createServer(app);

const PORT = Number(process.env.PORT || 8081);
const corsOrigin = process.env.CORS_ORIGIN || "*";
const corsOptions = {
  origin: corsOrigin === "*" ? true : corsOrigin,
  credentials: true
};

const io = new Server(server, {
  cors: corsOptions
});

app.use(cors(corsOptions));
app.use(express.json());

function buildAttendancePayload(userId) {
  return {
    records: getAttendance(userId),
    summary: getAttendanceSummary(userId),
    updatedAt: new Date().toISOString()
  };
}

function publishAttendanceUpdate(userId) {
  io.to(`user:${userId}`).emit("attendance:update", buildAttendancePayload(userId));
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "attendance-backend" });
});

app.post("/api/auth/login", (req, res) => {
  const username = String(req.body?.username || "").trim();
  const password = String(req.body?.password || "").trim();

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  const user = findUserByCredentials(username, password);

  if (!user) {
    return res.status(401).json({ message: "Invalid username or password" });
  }

  const token = signToken(user);
  const publicUser = sanitizeUser(user);

  return res.json({
    token,
    user: publicUser,
    ...buildAttendancePayload(publicUser.id)
  });
});

app.get("/api/attendance", authMiddleware, (req, res) => {
  return res.json(buildAttendancePayload(req.user.id));
});

app.get("/api/attendance/summary", authMiddleware, (req, res) => {
  return res.json(getAttendanceSummary(req.user.id));
});

app.post("/api/attendance", authMiddleware, (req, res) => {
  const status = String(req.body?.status || "").toUpperCase();
  const dateInput = String(req.body?.date || "").trim();
  const date = dateInput || new Date().toISOString().split("T")[0];

  if (!["PRESENT", "ABSENT"].includes(status)) {
    return res
      .status(400)
      .json({ message: "status must be PRESENT or ABSENT" });
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ message: "date must be YYYY-MM-DD" });
  }

  upsertAttendance(req.user.id, date, status);
  const payload = buildAttendancePayload(req.user.id);
  publishAttendanceUpdate(req.user.id);

  return res.status(201).json(payload);
});

io.use(socketAuth);
io.on("connection", (socket) => {
  const userId = socket.user.id;
  socket.join(`user:${userId}`);
  socket.emit("attendance:update", buildAttendancePayload(userId));

  socket.on("attendance:refresh", () => {
    socket.emit("attendance:update", buildAttendancePayload(userId));
  });
});

server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Attendance backend running on http://localhost:${PORT}`);
});
