/**
 * Socket.io Event Handlers
 *
 * Manages:
 *  - Authentication handshake (JWT verification)
 *  - Room join / leave
 *  - Active user tracking per room
 *  - Real-time message broadcasting
 *  - Typing indicators
 */

const { verifyToken } = require("../middleware/auth");
const { getOrCreateRoom, removeSocketFromAllRooms } = require("../models");

// roomId -> Map<socketId, username>
const activeUsers = new Map();

function getActiveUsersList(roomId) {
  const room = activeUsers.get(roomId);
  if (!room) return [];
  return [...room.values()];
}

function registerSocketHandlers(io) {
  // ── Auth Middleware ───────────────────────────────────────────────────────
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Authentication required"));

    try {
      socket.user = verifyToken(token);
      next();
    } catch {
      next(new Error("Invalid or expired token"));
    }
  });

  // ── Connection ────────────────────────────────────────────────────────────
  io.on("connection", (socket) => {
    console.log(`[Socket] Connected: ${socket.user.username} (${socket.id})`);

    // ── Join Room ───────────────────────────────────────────────────────────
    socket.on("room:join", ({ roomId }) => {
      if (!roomId) return;

      socket.join(roomId);
      getOrCreateRoom(roomId); // ensure it exists in model

      // Track active users
      if (!activeUsers.has(roomId)) activeUsers.set(roomId, new Map());
      activeUsers.get(roomId).set(socket.id, socket.user.username);

      // Store current room on socket for cleanup on disconnect
      socket.currentRoom = roomId;

      console.log(`[Socket] ${socket.user.username} joined room: ${roomId}`);

      // Notify everyone in the room (including the joining user)
      io.to(roomId).emit("room:users", getActiveUsersList(roomId));

      // System notification to other users
      socket.to(roomId).emit("room:user_joined", {
        username: socket.user.username,
        timestamp: new Date().toISOString(),
      });
    });

    // ── Leave Room ──────────────────────────────────────────────────────────
    socket.on("room:leave", ({ roomId }) => {
      handleLeave(socket, io, roomId);
    });

    // ── Send Message (direct socket path — alternative to REST) ─────────────
    // The primary message path uses REST + webhook simulation.
    // This event is kept for clients that prefer the pure-socket approach.
    socket.on("message:send", ({ roomId, text }) => {
      if (!roomId || !text?.trim()) return;
      // Message creation is handled via REST API (routes/messages.js)
      // which then calls io.to(roomId).emit("message:new", ...)
      // This handler is intentionally left as a no-op to prevent duplicates.
    });

    // ── Typing Indicator ────────────────────────────────────────────────────
    socket.on("typing:start", ({ roomId }) => {
      socket.to(roomId).emit("typing:start", { username: socket.user.username });
    });

    socket.on("typing:stop", ({ roomId }) => {
      socket.to(roomId).emit("typing:stop", { username: socket.user.username });
    });

    // ── Disconnect ──────────────────────────────────────────────────────────
    socket.on("disconnect", () => {
      console.log(`[Socket] Disconnected: ${socket.user.username} (${socket.id})`);
      if (socket.currentRoom) handleLeave(socket, io, socket.currentRoom);
      removeSocketFromAllRooms(socket.id);
    });
  });
}

function handleLeave(socket, io, roomId) {
  socket.leave(roomId);

  if (activeUsers.has(roomId)) {
    activeUsers.get(roomId).delete(socket.id);
    io.to(roomId).emit("room:users", getActiveUsersList(roomId));
    socket.to(roomId).emit("room:user_left", {
      username: socket.user.username,
      timestamp: new Date().toISOString(),
    });
  }
}

module.exports = { registerSocketHandlers };
