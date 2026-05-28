import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { client } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import type { Book, SellerSummary } from "../types";
import { getSellerId } from "../utils/book";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { MessageComposerModal } from "../components/MessageComposerModal";
import { toApiUrl } from "../utils/urls";

function sellerName(book: Book): string {
  const s = book.seller;
  if (typeof s === "object" && s && "name" in s) return (s as SellerSummary).name;
  return "Seller";
}

export function BookDetailPage() {
  const { bookId } = useParams<{ bookId: string }>();
  const navigate = useNavigate();
  const { token, user } = useAuth();

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [messageOpen, setMessageOpen] = useState(false);
  const [messageSending, setMessageSending] = useState(false);
  const [messageError, setMessageError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookId) {
      setError("Missing book id.");
      setLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await client.get(`/api/books/${bookId}`);
        const b = res.data?.book as Book;
        if (!cancelled) {
          if (!b) setError("Book not found.");
          else setBook(b);
        }
      } catch {
        if (!cancelled) setError("Could not load this book.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [bookId]);

  const isOwnListing = Boolean(user?.id && book && getSellerId(book) === String(user.id));

  async function addToCart() {
    if (!book) return;
    if (!token) {
      navigate("/auth", { state: { from: `/books/${book._id}`, intent: "addToCart", bookId: book._id } });
      return;
    }
    try {
      await client.post("/api/cart/items", { bookId: book._id });
    } catch {
      setError("Could not add to cart.");
    }
  }

  async function sendMessage(payload: { bookId: string; content: string }) {
    if (!token) return;
    setMessageSending(true);
    setMessageError(null);
    try {
      await client.post(`/api/messages/${payload.bookId}`, { content: payload.content });
      setMessageOpen(false);
    } catch {
      setMessageError("Failed to send message.");
    } finally {
      setMessageSending(false);
    }
  }

  if (loading) {
    return (
      <div className="container">
        <LoadingSpinner label="Loading book..." />
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="container">
        <ErrorBanner message={error || "Not found."} />
        <div className="spacer" />
        <Link to="/" className="btn">
          Back to listings
        </Link>
      </div>
    );
  }

  const phone = book.phone?.trim();

  return (
    <div className="container">
      <div className="row" style={{ marginBottom: 14 }}>
        <Link to="/" className="btn">
          ← All books
        </Link>
        {isOwnListing ? (
          <Link className="btn green" to={`/edit-book/${book._id}`}>
            Edit listing
          </Link>
        ) : null}
      </div>

      <div className="panel">
        <div className="panel-inner book-detail">
          <div className="book-detail-grid">
            <div>
              <img className="book-detail-img" src={toApiUrl(book.imageUrl)} alt={book.title} />
            </div>
            <div>
              <h1 className="title" style={{ fontSize: 26 }}>
                {book.title}
              </h1>
              <p className="subtitle">
                by {book.author} · <span className="badge">{book.category}</span>{" "}
                <span className="badge">{book.condition}</span>
              </p>

              <div className="price" style={{ fontSize: 28, marginTop: 12 }}>
                ₹{book.price}
              </div>

              <div className="spacer" />

              <div className="meta" style={{ marginBottom: 8 }}>
                Listed by <strong>{sellerName(book)}</strong>
              </div>

              {phone ? (
                <div className="field" style={{ maxWidth: 320 }}>
                  <label>Contact phone</label>
                  <div>
                    <a className="btn green" href={`tel:${phone.replace(/\s/g, "")}`}>
                      {phone}
                    </a>
                  </div>
                </div>
              ) : (
                <div className="alert">No phone on file for this listing.</div>
              )}

              <div className="spacer" />

              <div className="row">
                <button className="btn primary" type="button" onClick={addToCart}>
                  Add to cart
                </button>
                {!isOwnListing ? (
                  <button
                    className="btn"
                    type="button"
                    onClick={() => {
                      if (!token) {
                        navigate("/auth", {
                          state: { from: `/books/${book._id}`, intent: "message", bookId: book._id },
                        });
                        return;
                      }
                      setMessageError(null);
                      setMessageOpen(true);
                    }}
                  >
                    Message seller
                  </button>
                ) : null}
              </div>

              <div className="spacer" />

              <h2 className="title" style={{ fontSize: 18 }}>
                Description
              </h2>
              <p style={{ lineHeight: 1.55, marginTop: 8, whiteSpace: "pre-wrap" }}>{book.description}</p>
            </div>
          </div>
        </div>
      </div>

      <MessageComposerModal
        open={messageOpen}
        book={book}
        onClose={() => setMessageOpen(false)}
        onSend={sendMessage}
        sending={messageSending}
        error={messageError}
      />
    </div>
  );
}
