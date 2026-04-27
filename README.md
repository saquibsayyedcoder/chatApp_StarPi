# Nexus Chat — Real-Time Chat Application

A full-stack, real-time chat application built with **Next.js**, **Express + Socket.io**, and a **Strapi-compatible API architecture**.

---

## Table of Contents

1. “Project Overview” → Overview (cleaner)
2. “Technology Stack” → Tech Stack (industry standard)
3. “Features Implemented” → Core Features (stronger wording)
4. “Getting Started” → Setup & Installation (more practical)
5. “API Reference” → API Documentation (more professional)
6. “Socket.io Events Reference” → Socket.io Events (simplified)
7. “Strapi Integration Notes” → Strapi Integration (cleaner)
8. “UI Design” → User Interface & Design (more complete)

---

## 1. Project Overview

Nexus Chat is a real-time messaging application that allows users to:

- **Register** a new account or **log in** with an existing one
- **Join a named chat room** of their choice
- **Send and receive messages in real-time** using WebSockets
- **See a live list** of currently active users in their room
- **See typing indicators** when other users are composing a message
- View **chat history** loaded from the server on join

---

## 2. Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | **Next.js 14** (Pages Router) | SSR-capable React framework |
| Styling | **Tailwind CSS** | Utility-first CSS |
| Real-time client | **Socket.io-client 4** | WebSocket connection |
| Backend API | **Express 4** | REST endpoints (mirrors Strapi API surface) |
| Real-time server | **Socket.io 4** | Broadcast events to connected clients |
| Authentication | **JWT** (jsonwebtoken) + **bcryptjs** | Stateless auth, hashed passwords |
| Data Storage | In-memory store | Fast development; swap for Strapi DB |

---

## 3. Architecture & Design Decisions

### 3.1 Backend Architecture

```
                    ┌─────────────────────────────────────┐
                    │           Express Server              │
                    │                                       │
  Client ──REST──▶  │  POST /api/auth/register             │
  Client ──REST──▶  │  POST /api/auth/login                │
  Client ──REST──▶  │  GET  /api/messages/:roomId          │
  Client ──REST──▶  │  POST /api/messages   ─────────────▶ │ ──emits──▶ Socket.io
                    │                                       │
                    └────────────────────┬──────────────────┘
                                         │
                    ┌────────────────────▼──────────────────┐
                    │           Socket.io Server             │
                    │                                        │
  Client ◀──WS───▶  │  room:join   / room:leave             │
  Client ◀──WS───▶  │  message:new (broadcast)              │
  Client ◀──WS───▶  │  room:users  (active user list)       │
  Client ◀──WS───▶  │  typing:start / typing:stop           │
                    └────────────────────────────────────────┘
```

### 3.2 Message Flow

1. User types a message and presses Enter / Send
2. **Frontend** sends `POST /api/messages` with `{ roomId, text }` and a JWT
3. **Backend** authenticates the JWT, persists the message, then calls `io.to(roomId).emit("message:new", message)` — this simulates a **Strapi webhook** lifecycle hook
4. **All clients** in that room receive `message:new` and append it to their UI
5. This ensures messages are persisted (REST) AND delivered in real-time (Socket.io)

### 3.3 Authentication Flow

```
Register/Login ──▶ POST /api/auth/* ──▶ bcrypt compare/hash ──▶ JWT signed (7 day TTL)
                                                                         │
Frontend stores JWT in localStorage ◀────────────────────────────────────┘
                │
                ├── REST calls: Authorization: Bearer <token>
                └── Socket.io: handshake.auth.token  ──▶ verified in io.use() middleware
```

---

## 4. Project Structure

```
chat-app/
├── backend/                        # Express + Socket.io server
│   ├── server.js                   # Entry point – HTTP + Socket.io bootstrap
│   ├── package.json
│   ├── .env.example
│   ├── middleware/
│   │   └── auth.js                 # JWT sign / verify / Express middleware
│   ├── models/
│   │   └── index.js                # In-memory store (users, messages, rooms)
│   ├── routes/
│   │   ├── auth.js                 # POST /register, POST /login
│   │   └── messages.js             # GET /:roomId, POST / (+ io emit)
│   └── socket/
│       └── handlers.js             # All Socket.io event handlers
│
└── frontend/                       # Next.js application
    ├── pages/
    │   ├── _app.js                 # Global CSS injection
    │   └── index.js                # Root page (auth gate → chat)
    ├── components/
    │   ├── AuthForm.jsx            # Register / Login form
    │   ├── ChatRoom.jsx            # Main chat UI + socket logic
    │   ├── MessageBubble.jsx       # Individual message renderer
    │   └── UserList.jsx            # Active users sidebar
    ├── lib/
    │   ├── api.js                  # Fetch-based REST client
    │   └── socket.js               # Socket.io singleton
    ├── styles/
    │   └── globals.css             # Tailwind + custom CSS vars + animations
    ├── next.config.js
    ├── tailwind.config.js
    └── .env.local.example
```

---

## 5. Features Implemented

### Core Features ✅

| Feature | Implementation |
|---------|---------------|
| User Registration | `POST /api/auth/register` — bcrypt-hashed password, JWT issued |
| User Login | `POST /api/auth/login` — credential check, JWT issued |
| Join Chat Room | Socket.io `room:join` event; user added to active users map |
| Send Messages | REST `POST /api/messages` → triggers Socket.io broadcast |
| Receive Messages | Socket.io `message:new` event listener in ChatRoom component |
| Active Users List | Socket.io `room:users` broadcast on join/leave |
| Message History | REST `GET /api/messages/:roomId` fetched on component mount |
| Leave Room | Socket.io `room:leave`; user removed from active users |

### Bonus Features ✅

| Feature | Implementation |
|---------|---------------|
| Typing Indicators | `typing:start` / `typing:stop` Socket.io events with auto-timeout |
| JWT Auth on Socket.io | `io.use()` middleware verifies token in handshake |
| Session Persistence | JWT + user stored in `localStorage`; rehydrated on page reload |
| System Messages | Join/leave events rendered as subtle inline notices |
| Error Handling | Form validation, API errors surfaced to UI, socket reconnection |
| Responsive Design | CSS Grid layout; sidebar hidden on mobile |
| Message Deduplication | Frontend deduplicates by message `id` to prevent double-display |

---

## 6. Getting Started

### Prerequisites

- Node.js 18+ and npm

### 6.1 Backend Setup

```bash
cd chat-app/backend
npm install

# Copy and optionally edit the env file
cp .env.example .env

# Start the development server (requires nodemon)
npm run dev

# Or start in production mode
npm start
```

The backend starts at **http://localhost:4000**

### 6.2 Frontend Setup

```bash
cd chat-app/frontend
npm install

# Copy env file
cp .env.local.example .env.local

# Start Next.js dev server
npm run dev
```

The frontend starts at **http://localhost:3000**

### 6.3 Running Both Together

Open two terminal windows:

```bash
# Terminal 1 — Backend
cd chat-app/backend && npm run dev

# Terminal 2 — Frontend
cd chat-app/frontend && npm run dev
```

Then open **http://localhost:3000** in your browser.

To test real-time: open a second browser tab / incognito window, register a different user, join the same room name.

---

## 7. API Reference

### Authentication

#### `POST /api/auth/register`

Register a new user.

**Request body:**
```json
{ "username": "alice", "password": "secret123" }
```

**Response `201`:**
```json
{
  "token": "<JWT>",
  "user": { "id": "uuid", "username": "alice" }
}
```

**Errors:** `400` missing fields, `400` too short, `409` username taken

---

#### `POST /api/auth/login`

Authenticate an existing user.

**Request body:**
```json
{ "username": "alice", "password": "secret123" }
```

**Response `200`:**
```json
{
  "token": "<JWT>",
  "user": { "id": "uuid", "username": "alice" }
}
```

**Errors:** `400` missing fields, `401` invalid credentials

---

### Messages

All message endpoints require `Authorization: Bearer <JWT>` header.

#### `GET /api/messages/:roomId`

Retrieve last 50 messages for a room.

**Response `200`:**
```json
{
  "data": [
    {
      "id": "uuid",
      "roomId": "general",
      "username": "alice",
      "text": "Hello!",
      "createdAt": "2024-01-01T12:00:00.000Z"
    }
  ]
}
```

---

#### `POST /api/messages`

Create a new message. Also broadcasts `message:new` to all Socket.io clients in `roomId`.

**Request body:**
```json
{ "roomId": "general", "text": "Hello world!" }
```

**Response `201`:**
```json
{
  "data": {
    "id": "uuid",
    "roomId": "general",
    "username": "alice",
    "text": "Hello world!",
    "createdAt": "2024-01-01T12:00:00.000Z"
  }
}
```

---

## 8. Socket.io Events Reference

### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `room:join` | `{ roomId: string }` | Join a chat room |
| `room:leave` | `{ roomId: string }` | Leave a chat room |
| `typing:start` | `{ roomId: string }` | User started typing |
| `typing:stop` | `{ roomId: string }` | User stopped typing |

### Server → Client

| Event | Payload | Description |
|-------|---------|-------------|
| `message:new` | `Message` object | New message in the room |
| `room:users` | `string[]` (usernames) | Updated active users list |
| `room:user_joined` | `{ username, timestamp }` | Another user joined |
| `room:user_left` | `{ username, timestamp }` | Another user left |
| `typing:start` | `{ username }` | Another user started typing |
| `typing:stop` | `{ username }` | Another user stopped typing |

### Authentication (Handshake)

```javascript
// Client must pass token in handshake auth:
const socket = io("http://localhost:4000", {
  auth: { token: "<JWT>" }
});
```

The server verifies the token in `io.use()` before the `connection` event fires. Invalid tokens cause a `connect_error` event on the client.

---

## 9. Strapi Integration Notes

This project is architected to mirror a Strapi deployment. Here is how each component maps to Strapi:

### Content Types

In a Strapi project, create these Content-Types:

**Message** (`api::message.message`)
```json
{
  "kind": "collectionType",
  "attributes": {
    "text":      { "type": "text",   "required": true },
    "roomId":    { "type": "string", "required": true },
    "username":  { "type": "string", "required": true },
    "userId":    { "type": "string" }
  }
}
```

### Bootstrap Socket.io in Strapi (`src/index.js`)

```javascript
// src/index.js
const { Server } = require("socket.io");

module.exports = {
  register() {},
  bootstrap({ strapi }) {
    const io = new Server(strapi.server.httpServer, {
      cors: { origin: "http://localhost:3000", credentials: true }
    });
    strapi.io = io;  // make accessible in lifecycle hooks
    // register handlers ...
  },
};
```

### Strapi Lifecycle Hook (Webhook Simulation)

```javascript
// src/api/message/content-types/message/lifecycles.js
module.exports = {
  async afterCreate(event) {
    const { result } = event;
    strapi.io
      .to(result.roomId)
      .emit("message:new", result);
  },
};
```

### API Endpoints

The Strapi Users & Permissions plugin provides:
- `POST /api/auth/local/register` → maps to our `POST /api/auth/register`
- `POST /api/auth/local`          → maps to our `POST /api/auth/login`

The Messages Content-Type generates:
- `GET  /api/messages?filters[roomId][$eq]=general` → maps to our `GET /api/messages/:roomId`
- `POST /api/messages`                               → same as our `POST /api/messages`

---

## 10. Code Quality & Best Practices

### Security
- Passwords are hashed with **bcrypt** (salt rounds: 10) — never stored in plain text
- JWTs use a configurable secret via environment variable with 7-day expiry
- Socket.io connections are authenticated via JWT in the handshake — unauthenticated sockets are rejected before any `connection` event fires
- CORS is locked to the configured client origin only

### Error Handling
- All REST routes wrap logic in `try/catch` and return structured `{ error: message }` JSON
- Socket.io `connect_error` events are caught and displayed to the user
- Form validation on both client (HTML5 + React state) and server
- Failed message sends restore the input text to prevent data loss

### Separation of Concerns
- Models (`models/index.js`) — data access only
- Routes (`routes/`) — HTTP concerns only
- Socket handlers (`socket/handlers.js`) — WebSocket concerns only
- Middleware (`middleware/auth.js`) — cross-cutting auth logic

### Frontend Patterns
- Socket.io client is a **singleton** (`lib/socket.js`) — prevents duplicate connections
- Message list uses **deduplication by ID** to handle edge cases
- `useEffect` cleanup properly removes all socket listeners and disconnects on unmount
- Session is persisted in `localStorage` and rehydrated to survive page refreshes

---

## 11. UI Design

The interface uses a **dark, futuristic aesthetic** with:

- **Color Palette:** Deep navy backgrounds (`#0e1117`), indigo brand color (`#6366f1`), sky blue accent (`#38bdf8`), and emerald for online status (`#34d399`)
- **Typography:** Syne (display headings) + DM Sans (body) + JetBrains Mono (code/status)
- **CSS Custom Properties:** All colors defined as CSS variables for consistency
- **Glassmorphism:** Auth card uses `backdrop-filter: blur` with semi-transparent background
- **Animations:** Slide-up for new messages, fade-in for system notices, pulse dots for typing
- **Responsive:** CSS Grid layout collapses on mobile (sidebar hidden, full-width chat)
- **Accessibility:** Semantic HTML (`<header>`, `<main>`, `<aside>`, `<footer>`), ARIA labels on icon buttons, keyboard navigation support (Enter to send)

---

## License

MIT — built for educational purposes.
