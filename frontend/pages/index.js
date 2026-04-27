/**
 * pages/index.js
 *
 * Root page — serves as both the landing and auth entry point.
 * On successful login/register, switches to the ChatRoom view.
 * Session is stored in localStorage for persistence across refreshes.
 */

import { useEffect, useState } from "react";
import Head from "next/head";
import AuthForm from "../components/AuthForm";
import ChatRoom from "../components/ChatRoom";

const SESSION_KEY = "nexus_chat_session";

export default function HomePage() {
  const [session, setSession] = useState(null); // { token, user, room }
  const [loaded, setLoaded]   = useState(false);

  // Rehydrate session from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(SESSION_KEY);
      if (stored) setSession(JSON.parse(stored));
    } catch { /* ignore */ }
    setLoaded(true);
  }, []);

  const handleAuthSuccess = ({ token, user, room }) => {
    const s = { token, user, room };
    setSession(s);
    localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  };

  const handleLeave = () => {
    setSession(null);
    localStorage.removeItem(SESSION_KEY);
  };

  if (!loaded) return null; // avoid hydration mismatch

  return (
    <>
      <Head>
        <title>Nexus Chat{session ? ` — #${session.room}` : ""}</title>
        <meta name="description" content="Real-time chat application built with Next.js, Express, and Socket.io" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>💬</text></svg>" />
      </Head>

      {session ? (
        <ChatRoom
          token={session.token}
          user={session.user}
          room={session.room}
          onLeave={handleLeave}
        />
      ) : (
        <AuthForm onSuccess={handleAuthSuccess} />
      )}
    </>
  );
}
