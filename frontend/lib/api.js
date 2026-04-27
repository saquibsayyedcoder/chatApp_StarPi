/**
 * API Client
 * Thin wrapper around fetch / axios for all REST API calls.
 */

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...options.headers,
    },
    method: options.method || "GET",
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const api = {
  register: (username, password) =>
    request("/api/auth/register", { method: "POST", body: { username, password } }),

  login: (username, password) =>
    request("/api/auth/login", { method: "POST", body: { username, password } }),

  getMessages: (roomId, token) =>
    request(`/api/messages/${roomId}`, { token }),

  sendMessage: (roomId, text, token) =>
    request("/api/messages", { method: "POST", body: { roomId, text }, token }),
};
