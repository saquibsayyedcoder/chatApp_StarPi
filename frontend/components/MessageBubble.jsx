/**
 * MessageBubble
 * Renders a single chat message with sender info, timestamp, and appropriate styling.
 * System messages (join/leave) are displayed as subtle inline notices.
 */

export default function MessageBubble({ message, isSelf }) {
  // System messages (user joined / user left)
  if (message.system) {
    return (
      <div className="flex justify-center my-1">
        <span className="text-xs px-3 py-1 rounded-full"
          style={{ background: "rgba(99,102,241,0.08)", color: "var(--text-muted)" }}>
          {message.text}
        </span>
      </div>
    );
  }

  const initials = message.username?.slice(0, 2).toUpperCase() || "??";
  const time = new Date(message.createdAt).toLocaleTimeString([], {
    hour: "2-digit", minute: "2-digit",
  });

  if (isSelf) {
    return (
      <div className="flex flex-col items-end gap-1 animate-slide-up">
        <div className="flex items-end gap-2 max-w-xs lg:max-w-md">
          <span className="text-xs mb-1 flex-shrink-0" style={{ color: "var(--text-muted)" }}>{time}</span>
          <div className="bubble-self px-4 py-2.5 text-sm shadow-lg">
            {message.text}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-1 animate-slide-up">
      <div className="flex items-start gap-2 max-w-xs lg:max-w-md">
        {/* Avatar */}
        <div className="avatar flex-shrink-0 mt-1" style={{ width: 28, height: 28, fontSize: 10 }}>
          {initials}
        </div>
        <div>
          <div className="flex items-baseline gap-2 mb-0.5">
            <span className="text-xs font-semibold" style={{ color: "var(--brand-light)" }}>
              {message.username}
            </span>
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>{time}</span>
          </div>
          <div className="bubble-other px-4 py-2.5 text-sm">
            {message.text}
          </div>
        </div>
      </div>
    </div>
  );
}
