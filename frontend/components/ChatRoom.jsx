/**
 * ChatRoom
 * Core real-time chat UI.
 *
 * Responsibilities:
 *  1. Fetch message history on mount (REST GET /api/messages/:roomId)
 *  2. Connect to Socket.io and join the room
 *  3. Listen for new messages, user join/leave events, and typing indicators
 *  4. Send messages via REST POST /api/messages (backend fires Socket.io emit)
 *  5. Emit typing:start / typing:stop events
 *  6. Auto-scroll to newest message
 */

import { useEffect, useRef, useState, useCallback } from "react";
import { api } from "../lib/api";
import { getSocket, disconnectSocket } from "../lib/socket";
import MessageBubble from "./MessageBubble";
import UserList from "./UserList";

const TYPING_TIMEOUT_MS = 2000;

export default function ChatRoom({ token, user, room, onLeave }) {
  const [messages, setMessages]     = useState([]);
  const [users, setUsers]           = useState([]);
  const [text, setText]             = useState("");
  const [sending, setSending]       = useState(false);
  const [connected, setConnected]   = useState(false);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [error, setError]           = useState("");

  const bottomRef   = useRef(null);
  const socketRef   = useRef(null);
  const typingTimer = useRef(null);
  const isTyping    = useRef(false);

  // ── Scroll to bottom ────────────────────────────────────────────────────
  const scrollToBottom = useCallback(() => {
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
  }, []);

  // ── Append a message ────────────────────────────────────────────────────
  const appendMessage = useCallback((msg) => {
    setMessages((prev) => {
      // Deduplicate by id
      if (prev.find((m) => m.id === msg.id)) return prev;
      return [...prev, msg];
    });
    scrollToBottom();
  }, [scrollToBottom]);

  // ── Socket setup ─────────────────────────────────────────────────────────
  useEffect(() => {
    const socket = getSocket(token);
    socketRef.current = socket;

    // Auth errors
    socket.on("connect_error", (err) => {
      setError(`Connection error: ${err.message}`);
    });

    socket.on("connect", () => {
      setConnected(true);
      setError("");
      socket.emit("room:join", { roomId: room });
    });

    socket.on("disconnect", () => setConnected(false));

    // Active users list
    socket.on("room:users", (list) => setUsers(list));

    // New message from server (broadcast after REST POST + webhook sim)
    socket.on("message:new", (msg) => appendMessage(msg));

    // System events
    socket.on("room:user_joined", ({ username }) => {
      appendMessage({
        id: `sys-join-${Date.now()}`,
        system: true,
        text: `${username} joined the room`,
        createdAt: new Date().toISOString(),
      });
    });

    socket.on("room:user_left", ({ username }) => {
      appendMessage({
        id: `sys-left-${Date.now()}`,
        system: true,
        text: `${username} left the room`,
        createdAt: new Date().toISOString(),
      });
    });

    // Typing indicators
    socket.on("typing:start", ({ username }) => {
      setTypingUsers((prev) => new Set([...prev, username]));
    });
    socket.on("typing:stop", ({ username }) => {
      setTypingUsers((prev) => { const n = new Set(prev); n.delete(username); return n; });
    });

    socket.connect();

    return () => {
      socket.emit("room:leave", { roomId: room });
      socket.off("connect");
      socket.off("connect_error");
      socket.off("disconnect");
      socket.off("room:users");
      socket.off("message:new");
      socket.off("room:user_joined");
      socket.off("room:user_left");
      socket.off("typing:start");
      socket.off("typing:stop");
      disconnectSocket();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Load message history ─────────────────────────────────────────────────
  useEffect(() => {
    api.getMessages(room, token)
      .then((res) => {
        setMessages(res.data || []);
        scrollToBottom();
      })
      .catch(() => {}); // history is optional; don't break on error
  }, [room, token, scrollToBottom]);

  // ── Send a message ────────────────────────────────────────────────────────
  const handleSend = async (e) => {
    e?.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setText("");
    stopTyping();
    setSending(true);
    setError("");

    try {
      // REST POST → backend creates message → emits Socket.io event to room
      await api.sendMessage(room, trimmed, token);
    } catch (err) {
      setError(err.message);
      setText(trimmed); // restore on failure
    } finally {
      setSending(false);
    }
  };

  // ── Typing indicator helpers ──────────────────────────────────────────────
  const startTyping = () => {
    if (isTyping.current) return;
    isTyping.current = true;
    socketRef.current?.emit("typing:start", { roomId: room });
  };

  const stopTyping = () => {
    if (!isTyping.current) return;
    isTyping.current = false;
    clearTimeout(typingTimer.current);
    socketRef.current?.emit("typing:stop", { roomId: room });
  };

  const handleTextChange = (e) => {
    setText(e.target.value);
    startTyping();
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(stopTyping, TYPING_TIMEOUT_MS);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ── Typing label ──────────────────────────────────────────────────────────
  const typingLabel = (() => {
    const list = [...typingUsers];
    if (!list.length) return null;
    if (list.length === 1) return `${list[0]} is typing`;
    if (list.length === 2) return `${list[0]} and ${list[1]} are typing`;
    return "Several people are typing";
  })();

  return (
    <div className="chat-layout">
      {/* ── Top bar ──────────────────────────────────────────────────────── */}
      <header className="col-span-2 flex items-center justify-between px-4 border-b"
        style={{
          background: "var(--bg-secondary)",
          borderColor: "var(--border)",
          gridColumn: "1 / -1",
        }}>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-white text-lg">#</span>
            <span className="font-display font-bold text-white text-lg">{room}</span>
          </div>
          <span className="text-xs px-2 py-0.5 rounded-full font-mono"
            style={{
              background: connected ? "rgba(52,211,153,0.1)" : "rgba(248,113,113,0.1)",
              color: connected ? "var(--success)" : "var(--danger)",
              border: `1px solid ${connected ? "rgba(52,211,153,0.25)" : "rgba(248,113,113,0.25)"}`,
            }}>
            {connected ? "● connected" : "○ connecting…"}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm" style={{ color: "var(--text-muted)" }}>
            Signed in as <span style={{ color: "var(--brand-light)" }}>{user.username}</span>
          </span>
          <button onClick={onLeave}
            className="text-xs px-3 py-1.5 rounded-lg transition-colors"
            style={{ background: "rgba(248,113,113,0.08)", color: "var(--danger)", border: "1px solid rgba(248,113,113,0.2)" }}
            onMouseEnter={(e) => e.currentTarget.style.background = "rgba(248,113,113,0.15)"}
            onMouseLeave={(e) => e.currentTarget.style.background = "rgba(248,113,113,0.08)"}
          >
            Leave
          </button>
        </div>
      </header>

      {/* ── Sidebar (users) ────────────────────────────────────────────────── */}
      <UserList users={users} room={room} currentUser={user.username} onLeave={onLeave} />

      {/* ── Message feed ─────────────────────────────────────────────────── */}
      <main className="flex flex-col overflow-hidden" style={{ gridRow: "2 / 3" }}>
        <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-2">
          {messages.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-16">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                style={{ background: "rgba(99,102,241,0.1)", border: "1px solid var(--border)" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--brand-light)"
                  strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
              </div>
              <p className="font-semibold text-white mb-1">No messages yet</p>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>Be the first to say something in <strong>#{room}</strong></p>
            </div>
          )}

          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isSelf={msg.username === user.username}
            />
          ))}

          {/* Typing indicator */}
          {typingLabel && (
            <div className="flex items-center gap-2 px-1 animate-fade-in">
              <div className="flex gap-1">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>{typingLabel}</span>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </main>

      {/* ── Input bar ────────────────────────────────────────────────────── */}
      <footer className="px-4 flex items-center gap-3"
        style={{
          gridColumn: "2 / 3",
          background: "var(--bg-secondary)",
          borderTop: "1px solid var(--border)",
        }}>
        {error && (
          <span className="absolute bottom-20 left-1/2 -translate-x-1/2 text-xs px-3 py-1 rounded-full animate-fade-in"
            style={{ background: "rgba(248,113,113,0.15)", color: "var(--danger)" }}>
            {error}
          </span>
        )}

        <input
          className="input-field flex-1"
          placeholder={`Message #${room}…`}
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          disabled={!connected}
          maxLength={500}
        />
        <button
          onClick={handleSend}
          disabled={!text.trim() || !connected || sending}
          className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all"
          style={{
            background: text.trim() && connected
              ? "linear-gradient(135deg,#6366f1,#4f46e5)"
              : "rgba(99,102,241,0.15)",
            color: text.trim() && connected ? "#fff" : "var(--text-muted)",
          }}
          aria-label="Send message"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </footer>
    </div>
  );
}
