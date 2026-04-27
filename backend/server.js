/**
 * Chat App – Backend Server
 * ─────────────────────────
 * Tech stack:
 *   Express   – REST API (mirrors Strapi's API surface)
 *   Socket.io – Real-time bi-directional communication
 *
 * Architecture note:
 *   In a full Strapi deployment this server.js would be placed at the root
 *   of the Strapi project and Socket.io would be bootstrapped via:
 *     /src/index.js  →  module.exports = { register, bootstrap, ... }
 *   Strapi's lifecycle hooks (afterCreate on the Message content-type) would
 *   call strapi.io.to(roomId).emit(...) to broadcast new messages.
 *   This standalone file replicates that pattern end-to-end.
 */

require("dotenv").config();
const http = require("http");
const express = require("express");
const cors = require("cors");
const { Server } = require("socket.io");

const authRoutes = require("./routes/auth");
const { router: messageRoutes, setIO } = require("./routes/messages");
const { registerSocketHandlers } = require("./socket/handlers");

const PORT = process.env.PORT || 4000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

// ── Express app ───────────────────────────────────────────────────────────────
const app = express();
app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

// Health-check
app.get("/api/health", (_, res) => res.json({ status: "ok", ts: new Date() }));

// 404 fallback
app.use((_, res) => res.status(404).json({ error: "Route not found" }));

// ── HTTP + Socket.io server ───────────────────────────────────────────────────
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: { origin: CLIENT_URL, methods: ["GET", "POST"], credentials: true },
  pingTimeout: 60000,
});

// Share io with message routes so REST POSTs can emit events (Strapi webhook sim)
setIO(io);

// Register all Socket.io event handlers
registerSocketHandlers(io);

// ── Start ─────────────────────────────────────────────────────────────────────
httpServer.listen(PORT, () => {
  console.log(`\n🚀 Chat backend running at http://localhost:${PORT}`);
  console.log(`   Socket.io listening on the same port`);
  console.log(`   Accepting connections from: ${CLIENT_URL}\n`);
});
