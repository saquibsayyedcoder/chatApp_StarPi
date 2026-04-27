/**
 * Messages Routes
 *
 * GET  /api/messages/:roomId  – fetch last 50 messages for a room
 * POST /api/messages          – create a new message
 *                               (also fires a Socket.io event, simulating a Strapi webhook)
 *
 * In a Strapi project the Content-Type "Message" would have:
 *   - text    (Text, required)
 *   - roomId  (Text, required)
 *   - username (Text, required)
 *   - userId  (Text)
 * And lifecycle hooks would broadcast via Socket.io in afterCreate().
 */

const router = require("express").Router();
const { authenticate } = require("../middleware/auth");
const { createMessage, getMessagesByRoom } = require("../models");

// Attach the io instance so routes can emit events (set by server.js)
let ioInstance = null;
function setIO(io) { ioInstance = io; }

// ── GET messages by room ──────────────────────────────────────────────────────
router.get("/:roomId", authenticate, (req, res) => {
  const messages = getMessagesByRoom(req.params.roomId);
  return res.json({ data: messages });
});

// ── POST new message ─────────────────────────────────────────────────────────
router.post("/", authenticate, (req, res) => {
  const { text, roomId } = req.body;

  if (!text || !text.trim())
    return res.status(400).json({ error: "Message text is required" });

  if (!roomId || !roomId.trim())
    return res.status(400).json({ error: "roomId is required" });

  const message = createMessage({
    roomId: roomId.trim(),
    userId: req.user.id,
    username: req.user.username,
    text: text.trim(),
  });

  /**
   * Strapi Webhook Simulation:
   * In a real Strapi project, you'd configure a webhook that fires on
   * entry.create for the Message content-type. That webhook would hit a
   * separate Socket.io server (or Strapi's custom server.js) and emit:
   *
   *   io.to(roomId).emit("message:new", message);
   *
   * Here we replicate that behaviour directly.
   */
  if (ioInstance) {
    ioInstance.to(roomId.trim()).emit("message:new", message);
  }

  return res.status(201).json({ data: message });
});

module.exports = { router, setIO };
