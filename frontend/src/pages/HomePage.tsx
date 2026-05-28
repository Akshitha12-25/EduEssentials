import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { client } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import type { Book } from "../types";
import { BookGrid } from "../components/BookGrid";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { MessageComposerModal } from "../components/MessageComposerModal";

export function HomePage() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");

  const [messageOpen, setMessageOpen] = useState(false);
  const [messageBook, setMessageBook] = useState<Book | null>(null);
  const [messageSending, setMessageSending] = useState(false);
  const [messageError, setMessageError] = useState<string | null>(null);

  async function loadBooks(params?: { q?: string; category?: string }) {
    setLoading(true);
    setError(null);
    try {
      const res = await client.get("/api/books", {
        params: {
          q: params?.q || undefined,
          category: params?.category || undefined,
        },
      });
      setBooks(res.data?.books || []);
    } catch (err) {
      setError("Failed to load books.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBooks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function addToCart(bookId: string) {
    if (!token) {
      navigate("/auth", { state: { from: "/cart", intent: "addToCart", bookId } });
      return;
    }
    try {
      await client.post("/api/cart/items", { bookId });
    } catch (err) {
      setError("Could not add to cart. Try again.");
    }
  }

  function openMessageModal(book: Book) {
    if (!token) {
      navigate("/auth", { state: { from: "/auth", intent: "message", bookId: book._id } });
      return;
    }
    setMessageBook(book);
    setMessageError(null);
    setMessageOpen(true);
  }

  async function sendMessage(payload: { bookId: string; content: string }) {
    if (!token) return;
    setMessageSending(true);
    setMessageError(null);
    try {
      await client.post(`/api/messages/${payload.bookId}`, { content: payload.content });
      setMessageOpen(false);
      setMessageBook(null);
    } catch (err) {
      setMessageError("Failed to send message.");
    } finally {
      setMessageSending(false);
    }
  }

  function onSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    loadBooks({ q, category });
  }

  return (
    <div className="container">
      <div className="panel">
        <div className="panel-inner">
          <h1 className="title">Buy & Sell second-hand books</h1>
          <p className="subtitle">Browse available books and message sellers directly.</p>

          <div className="spacer" />

          <form onSubmit={onSearchSubmit} className="row">
            <div className="field" style={{ flex: "1 1 260px" }}>
              <label htmlFor="q">Search by title/author</label>
              <input id="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g., React" />
            </div>
            <div className="field" style={{ flex: "1 1 220px" }}>
              <label htmlFor="category">Category</label>
              <input
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g., Programming"
              />
            </div>
            <div className="field" style={{ flex: "0 0 auto", alignSelf: "flex-end" }}>
              <button className="btn primary" type="submit">
                Search
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="spacer" />

      {loading ? <LoadingSpinner label="Loading books..." /> : null}
      {error ? <ErrorBanner message={error} /> : null}

      {!loading && !error ? (
        <BookGrid books={books} onAddToCart={addToCart} onMessageClick={openMessageModal} />
      ) : null}

      <MessageComposerModal
        open={messageOpen}
        book={messageBook}
        onClose={() => setMessageOpen(false)}
        onSend={sendMessage}
        sending={messageSending}
        error={messageError}
      />
    </div>
  );
}

