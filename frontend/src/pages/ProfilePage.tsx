import { useEffect, useState } from "react";
import { client } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import type { Book, Message } from "../types";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { MessagesList } from "../components/MessagesList";
import { MyBookCard } from "../components/MyBookCard";

export function ProfilePage() {
  const { user, refreshMe } = useAuth();

  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [listings, setListings] = useState<Book[]>([]);
  const [listingsLoading, setListingsLoading] = useState(false);
  const [listingsError, setListingsError] = useState<string | null>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState<string | null>(null);

  async function loadListings() {
    setListingsLoading(true);
    setListingsError(null);
    try {
      const res = await client.get("/api/books/mine");
      setListings(res.data?.books || []);
    } catch {
      setListingsError("Failed to load your listings.");
    } finally {
      setListingsLoading(false);
    }
  }

  async function loadMessages() {
    setMessagesLoading(true);
    setMessagesError(null);
    try {
      const res = await client.get("/api/messages");
      setMessages(res.data?.messages || []);
    } catch {
      setMessagesError("Failed to load messages.");
    } finally {
      setMessagesLoading(false);
    }
  }

  useEffect(() => {
    if (!user) {
      setProfileLoading(true);
      setProfileError(null);
      refreshMe()
        .catch(() => setProfileError("Failed to load profile."))
        .finally(() => setProfileLoading(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    loadListings();
    loadMessages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function deleteListing(bookId: string) {
    setListingsError(null);
    try {
      await client.delete(`/api/books/${bookId}`);
      await loadListings();
    } catch {
      setListingsError("Failed to delete listing.");
    }
  }

  return (
    <div className="container">
      <div className="panel">
        <div className="panel-inner">
          <h1 className="title">Profile</h1>
          <p className="subtitle">{user ? `Welcome, ${user.name}` : "Loading your account..."}</p>
          {profileLoading ? <LoadingSpinner label="Loading profile..." /> : null}
          {profileError ? <ErrorBanner message={profileError} /> : null}
        </div>
      </div>

      <div className="spacer" />

      <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <div className="panel">
          <div className="panel-inner">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <h2 className="title" style={{ fontSize: 18 }}>
                My listings
              </h2>
            </div>

            {listingsLoading ? <LoadingSpinner label="Loading listings..." /> : null}
            {listingsError ? <ErrorBanner message={listingsError} /> : null}

            {!listingsLoading && !listingsError && !listings.length ? (
              <div className="alert">You haven't listed any books yet.</div>
            ) : null}

            {!listingsLoading && !listingsError && listings.length ? (
              <div className="grid books" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
                {listings.map((b) => (
                  <MyBookCard key={b._id} book={b} onDelete={deleteListing} />
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <div className="panel">
          <div className="panel-inner">
            <h2 className="title" style={{ fontSize: 18 }}>
              Messages
            </h2>
            {messagesLoading ? <LoadingSpinner label="Loading messages..." /> : null}
            {messagesError ? <ErrorBanner message={messagesError} /> : null}
            {!messagesLoading && !messagesError && user?.id ? (
              <MessagesList messages={messages} currentUserId={user.id} onAfterReply={loadMessages} />
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

