import { useState } from "react";
import { api } from "../lib/api";

/**
 * AuthForm
 * Toggleable Register / Login form.
 * On success calls onSuccess({ token, user }) so the parent page can store the session.
 */
export default function AuthForm({ onSuccess }) {
  const [mode, setMode]     = useState("login"); // "login" | "register"
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [room, setRoom]     = useState("");
  const [error, setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!room.trim()) { setError("Please enter a room name"); return; }

    setLoading(true);
    try {
      const data = mode === "register"
        ? await api.register(username.trim(), password)
        : await api.login(username.trim(), password);

      onSuccess({ token: data.token, user: data.user, room: room.trim() });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-bg">
      <div className="glass-card w-full max-w-sm mx-4 p-8 animate-fade-in">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg,#6366f1,#38bdf8)" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2"
              strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <span className="font-display text-xl font-bold text-white tracking-tight">Nexus Chat</span>
        </div>

        <h2 className="text-2xl font-display font-bold text-white mb-1">
          {mode === "login" ? "Welcome back" : "Create account"}
        </h2>
        <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
          {mode === "login" ? "Sign in to continue chatting" : "Join the conversation today"}
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: "var(--text-secondary)" }}>
              Username
            </label>
            <input
              className="input-field"
              placeholder="e.g. johndoe"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
              minLength={3}
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: "var(--text-secondary)" }}>
              Password
            </label>
            <input
              className="input-field"
              type="password"
              placeholder="Min. 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              required
              minLength={6}
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: "var(--text-secondary)" }}>
              Chat Room
            </label>
            <input
              className="input-field"
              placeholder="e.g. general, dev-talk, random"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              required
            />
          </div>

          {error && (
            <div className="text-xs px-3 py-2 rounded-lg animate-fade-in"
              style={{ background: "rgba(248,113,113,0.1)", color: "var(--danger)", border: "1px solid rgba(248,113,113,0.25)" }}>
              {error}
            </div>
          )}

          <button className="btn-primary mt-2" type="submit" disabled={loading}>
            {loading ? "Please wait…" : mode === "login" ? "Sign In →" : "Create Account →"}
          </button>
        </form>

        <p className="text-center text-xs mt-5" style={{ color: "var(--text-muted)" }}>
          {mode === "login" ? "Don't have an account? " : "Already have an account? "}
          <button
            onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
            className="underline font-medium"
            style={{ color: "var(--brand-light)" }}
          >
            {mode === "login" ? "Register" : "Sign in"}
          </button>
        </p>
      </div>
    </div>
  );
}
