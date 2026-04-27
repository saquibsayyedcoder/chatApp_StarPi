/**
 * In-Memory Data Store
 * In a production Strapi setup, these would be Strapi Content-Types:
 *   - api::user.user     (registered users)
 *   - api::message.message (chat messages)
 *   - api::room.room     (chat rooms)
 *
 * This module simulates Strapi's database layer for standalone use.
 */

const { v4: uuidv4 } = require("uuid");

// ---------- Users ----------
const users = new Map(); // id -> user object

function createUser({ username, password }) {
  const existing = [...users.values()].find(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  );
  if (existing) throw new Error("Username already taken");

  const user = {
    id: uuidv4(),
    username,
    password, // pre-hashed by caller
    createdAt: new Date().toISOString(),
  };
  users.set(user.id, user);
  return user;
}

function findUserByUsername(username) {
  return [...users.values()].find(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  ) || null;
}

function findUserById(id) {
  return users.get(id) || null;
}

// ---------- Messages ----------
const messages = []; // array, ordered by creation

function createMessage({ roomId, userId, username, text }) {
  const msg = {
    id: uuidv4(),
    roomId,
    userId,
    username,
    text,
    createdAt: new Date().toISOString(),
  };
  messages.push(msg);
  return msg;
}

function getMessagesByRoom(roomId, limit = 50) {
  return messages
    .filter((m) => m.roomId === roomId)
    .slice(-limit)
    .map(({ id, username, text, createdAt }) => ({
      id, username, text, createdAt, roomId,
    }));
}

// ---------- Rooms ----------
const rooms = new Map(); // roomId -> Set of socket IDs

function getOrCreateRoom(roomId) {
  if (!rooms.has(roomId)) rooms.set(roomId, new Set());
  return rooms.get(roomId);
}

function removeSocketFromAllRooms(socketId) {
  for (const [, members] of rooms) members.delete(socketId);
}

module.exports = {
  createUser,
  findUserByUsername,
  findUserById,
  createMessage,
  getMessagesByRoom,
  getOrCreateRoom,
  removeSocketFromAllRooms,
};
