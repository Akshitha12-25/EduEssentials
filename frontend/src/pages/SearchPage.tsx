import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { client } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import type { Book } from "../types";
import { BookGrid } from "../components/BookGrid";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { MessageComposerModal } from "../components/MessageComposerModal";

export function SearchPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const qFromUrl = params.get("q") || "";
  const categoryFromUrl = params.get("category") || "";

  const [q, setQ] = useState(qFromUrl);
  const [category, setCategory] = useState(categoryFromUrl);

  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [messageOpen, setMessageOpen] = useState(false);
  const [messageBook, setMessageBook] = useState<Book | null>(null);
  const [messageSending, setMessageSending] = useState(false);
  const [messageError, setMessageError] = useState<string | null>(null);

  // Keep form in sync when URL changes (e.g. back button, shared link).
  useEffect(() => {
    setQ(qFromUrl);
    setCategory(categoryFromUrl);
  }, [qFromUrl, categoryFromUrl]);

  const hasQuery = Boolean(qFromUrl.trim() || categoryFromUrl.trim());

  async function loadBooks() {
    setLoading(true);
    setError(null);
    try {
      const res = await client.get("/api/books", {
        params: {
          q: qFromUrl.trim() || undefined,
          category: categoryFromUrl.trim() || undefined,
        },
      });
      setBooks(res.data?.books || []);
    } catch {
      setError("Failed to load results.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (hasQuery) loadBooks();
    else {
      setBooks([]);
      setError(null);
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasQuery, qFromUrl, categoryFromUrl]);

  function onSearchSubmit(e: FormEvent) {
    e.preventDefault();
    const next = new URLSearchParams();
    if (q.trim()) next.set("q", q.trim());
    if (category.trim()) next.set("category", category.trim());
    setParams(next);
  }

  async function addToCart(bookId: string) {
    if (!token) {
      navigate("/auth", { state: { from: "/search", intent: "addToCart", bookId } });
      return;
    }
    try {
      await client.post("/api/cart/items", { bookId });
    } catch {
      setError("Could not add to cart.");
    }
  }

  function openMessageModal(book: Book) {
    if (!token) {
      navigate("/auth", { state: { from: "/search", intent: "message", bookId: book._id } });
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
    } catch {
      setMessageError("Failed to send message.");
    } finally {
      setMessageSending(false);
    }
  }

  return (
    <div className="container">
      <div className="panel">
        <div className="panel-inner">
          <h1 className="title">Search books</h1>
          <p className="subtitle">Search by title, author, or category — same as Home.</p>

          <div className="spacer" />

          <form onSubmit={onSearchSubmit} className="row">
            <div className="field" style={{ flex: "1 1 260px" }}>
              <label htmlFor="search-q">Search by title/author</label>
              <input
                id="search-q"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="e.g., React"
              />
            </div>
            <div className="field" style={{ flex: "1 1 220px" }}>
              <label htmlFor="search-category">Category</label>
              <input
                id="search-category"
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

          {hasQuery ? (
            <p className="subtitle" style={{ marginTop: 14 }}>
              Results for{" "}
              <span className="badge">
                {qFromUrl.trim() ? `q="${qFromUrl.trim()}"` : "q=∅"}{" "}
                {categoryFromUrl.trim() ? `category="${categoryFromUrl.trim()}"` : ""}
              </span>
            </p>
          ) : (
            <p className="subtitle" style={{ marginTop: 14 }}>
              Enter a keyword or category and press <strong>Search</strong>. Or go to{" "}
              <Link to="/">Home</Link> to browse all listings.
            </p>
          )}
        </div>
      </div>

      <div className="spacer" />

      {hasQuery && loading ? <LoadingSpinner label="Searching..." /> : null}
      {error ? <ErrorBanner message={error} /> : null}

      {hasQuery && !loading && !error ? (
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
