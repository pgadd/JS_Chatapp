require('dotenv').config();
const express = require("express");
const cors = require("cors");
const http = require("http");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");
const pool = require("./db");
const { PORT, JWT_SECRET } = require("./config");

const authRoutes = require("./routes/auth");
const usersRoutes = require("./routes/users");
const groupsRoutes = require("./routes/groups");
const messagesRoutes = require("./routes/messages");

const app = express();

// CORS for REST
app.use(cors({
  origin: "http://localhost:5173", // frontend origin
  credentials: true
}));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/groups", groupsRoutes);
app.use("/api/messages", messagesRoutes);

// Create http server and socket.io server
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ["websocket", "polling"]
});

// online users mapping: userId -> Set of socketIds
const onlineUsers = new Map();

function addUserSocket(userId, socketId) {
  if (!onlineUsers.has(userId)) onlineUsers.set(userId, new Set());
  onlineUsers.get(userId).add(socketId);
}
function removeUserSocket(userId, socketId) {
  if (!onlineUsers.has(userId)) return;
  onlineUsers.get(userId).delete(socketId);
  if (onlineUsers.get(userId).size === 0) onlineUsers.delete(userId);
}
function getUserSockets(userId) {
  return onlineUsers.has(userId) ? Array.from(onlineUsers.get(userId)) : [];
}

// Socket auth middleware (reads token from handshake.auth.token)
io.use((socket, next) => {
  const token = socket.handshake.auth && socket.handshake.auth.token;
  if (!token) return next(new Error("Authentication error"));
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return next(new Error("Authentication error"));
    socket.user = user; // { id, username }
    next();
  });
});

io.on("connection", (socket) => {
  const userId = socket.user.id;
  addUserSocket(userId, socket.id);
  console.log(`User connected: ${socket.user.username} (id ${userId}) - sockets: ${getUserSockets(userId).length}`);


  // Handle private message
  // data: { receiverId, content }
  socket.on("sendPrivateMessage", async (data, callback) => {
    try {
      const senderId = socket.user.id;
      const receiverId = Number(data.receiverId);
      const content = data.content;

      const result = await pool.query(
        `INSERT INTO private_messages (sender_id, receiver_id, content)
         VALUES ($1,$2,$3) RETURNING id, sender_id, receiver_id, content, created_at`,
        [senderId, receiverId, content]
      );
      const msgRow = result.rows[0];

      // fetch sender username
      const userRes = await pool.query("SELECT username FROM users WHERE id = $1", [senderId]);
      const sender_username = userRes.rows[0]?.username || "Unknown";

      const message = { ...msgRow, sender_username };

      // emit to receiver if online
      const sockets = getUserSockets(receiverId);
      sockets.forEach(sid => io.to(sid).emit("newPrivateMessage", message));

      // also emit to sender sockets (so sender's other tabs update)
      getUserSockets(senderId).forEach(sid => io.to(sid).emit("newPrivateMessage", message));

      if (callback) callback(message);
    } catch (err) {
      console.error("sendPrivateMessage error", err);
      if (callback) callback({ error: "Server error" });
    }
  });

  // Handle group message
  // data: { groupId, content }
  socket.on("sendGroupMessage", async (data, callback) => {
    try {
      const senderId = socket.user.id;
      const groupId = Number(data.groupId);
      const content = data.content;

      // Check membership
      const mem = await pool.query("SELECT 1 FROM group_members WHERE group_id=$1 AND user_id=$2", [groupId, senderId]);
      if (mem.rows.length === 0) {
        if (callback) return callback({ error: "Not a member" });
      }

      const result = await pool.query(
        `INSERT INTO group_messages (group_id, sender_id, content)
         VALUES ($1,$2,$3) RETURNING id, group_id, sender_id, content, created_at`,
        [groupId, senderId, content]
      );
      const msgRow = result.rows[0];

      const userRes = await pool.query("SELECT username FROM users WHERE id = $1", [senderId]);
      const sender_username = userRes.rows[0]?.username || "Unknown";
      const message = { ...msgRow, sender_username };

      // get members and emit to their sockets
      const membersRes = await pool.query("SELECT user_id FROM group_members WHERE group_id=$1", [groupId]);
      for (const r of membersRes.rows) {
        const sockets = getUserSockets(r.user_id);
        sockets.forEach(sid => io.to(sid).emit("newGroupMessage", message));
      }

      if (callback) callback(message);
    } catch (err) {
      console.error("sendGroupMessage error", err);
      if (callback) callback({ error: "Server error" });
    }
  });

  socket.on("disconnect", () => {
    removeUserSocket(userId, socket.id);
    console.log(`User disconnected: ${socket.user.username} (id ${userId})`);
  });
});

// Start server
server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
