/**
 * UserList
 * Shows the active users in the current room in a sidebar panel.
 * Each user has a generated gradient avatar and a green "online" dot.
 */

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg,#6366f1,#38bdf8)",
  "linear-gradient(135deg,#f43f5e,#fb923c)",
  "linear-gradient(135deg,#34d399,#06b6d4)",
  "linear-gradient(135deg,#a78bfa,#ec4899)",
  "linear-gradient(135deg,#fbbf24,#f43f5e)",
  "linear-gradient(135deg,#22d3ee,#6366f1)",
];

function gradientFor(username) {
  let hash = 0;
  for (let i = 0; i < username.length; i++) hash = username.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

export default function UserList({ users, room, currentUser, onLeave }) {
  return (
    <aside className="sidebar flex flex-col"
      style={{ background: "var(--bg-secondary)", borderRight: "1px solid var(--border)" }}>

      {/* Room info */}
      <div className="px-4 py-4 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-2 mb-1">
          <div className="w-2 h-2 rounded-full" style={{ background: "var(--success)" }} />
          <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
            Room
          </span>
        </div>
        <p className="font-display font-bold text-white text-base truncate">#{room}</p>
      </div>

      {/* Users */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        <p className="text-xs uppercase tracking-widest font-semibold px-2 mb-2"
          style={{ color: "var(--text-muted)" }}>
          Online — {users.length}
        </p>

        <ul className="flex flex-col gap-0.5">
          {users.map((username) => (
            <li key={username} className="user-badge">
              <div className="relative">
                <div className="avatar" style={{ background: gradientFor(username) }}>
                  {username.slice(0, 2).toUpperCase()}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2"
                  style={{ background: "var(--success)", borderColor: "var(--bg-secondary)" }} />
              </div>
              <span className="text-sm truncate"
                style={{ color: username === currentUser ? "var(--brand-light)" : "var(--text-secondary)" }}>
                {username}
                {username === currentUser && <span className="ml-1 text-xs" style={{ color: "var(--text-muted)" }}>(you)</span>}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Leave button */}
      <div className="p-3 border-t" style={{ borderColor: "var(--border)" }}>
        <button onClick={onLeave}
          className="w-full py-2 rounded-lg text-xs font-semibold transition-all"
          style={{
            background: "rgba(248,113,113,0.08)",
            color: "var(--danger)",
            border: "1px solid rgba(248,113,113,0.2)",
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = "rgba(248,113,113,0.15)"}
          onMouseLeave={(e) => e.currentTarget.style.background = "rgba(248,113,113,0.08)"}
        >
          ← Leave Room
        </button>
      </div>
    </aside>
  );
}
