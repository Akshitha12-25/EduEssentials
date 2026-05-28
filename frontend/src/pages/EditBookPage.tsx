import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { client } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import type { Book } from "../types";
import { getSellerId } from "../utils/book";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { toApiUrl } from "../utils/urls";

export function EditBookPage() {
  const { bookId } = useParams<{ bookId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [book, setBook] = useState<Book | null>(null);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [price, setPrice] = useState<string>("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("Good");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookId) {
      setFetchError("Missing book id.");
      setFetchLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      setFetchLoading(true);
      setFetchError(null);
      try {
        const res = await client.get(`/api/books/${bookId}`);
        const b = res.data?.book as Book;
        if (cancelled) return;
        if (!b) {
          setFetchError("Book not found.");
          return;
        }
        setBook(b);
        setTitle(b.title);
        setAuthor(b.author);
        setPrice(String(b.price));
        setCategory(b.category);
        setCondition(b.condition);
        setDescription(b.description);
        setPhone(b.phone?.trim() || "");
      } catch {
        if (!cancelled) setFetchError("Could not load this listing.");
      } finally {
        if (!cancelled) setFetchLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [bookId]);

  useEffect(() => {
    if (!book || !user?.id) return;
    if (getSellerId(book) !== String(user.id)) {
      navigate("/profile", { replace: true });
    }
  }, [book, user?.id, navigate]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!bookId) return;

    setSaving(true);
    setError(null);

    try {
      const fd = new FormData();
      fd.append("title", title);
      fd.append("author", author);
      fd.append("price", price);
      fd.append("category", category);
      fd.append("condition", condition);
      fd.append("description", description);
      fd.append("phone", phone.trim());
      if (imageFile) fd.append("image", imageFile);

      // Let axios set multipart boundary — manual Content-Type breaks Multer/body parsing
      await client.patch(`/api/books/${bookId}`, fd);

      navigate("/profile");
    } catch {
      setError("Failed to save. Check your inputs, image type/size, or that you own this listing.");
    } finally {
      setSaving(false);
    }
  }

  if (fetchLoading) {
    return (
      <div className="container">
        <LoadingSpinner label="Loading listing..." />
      </div>
    );
  }

  if (fetchError || !book) {
    return (
      <div className="container">
        <ErrorBanner message={fetchError || "Book not found."} />
        <div className="spacer" />
        <Link to="/profile" className="btn">
          Back to profile
        </Link>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="panel">
        <div className="panel-inner">
          <h1 className="title">Edit listing</h1>
          <p className="subtitle">Update details or replace the cover image (optional).</p>

          <div className="spacer" />

          {saving ? <LoadingSpinner label="Saving..." /> : null}
          {error ? <ErrorBanner message={error} /> : null}

          <div className="row" style={{ marginBottom: 16 }}>
            <div className="meta">Current image</div>
            <img
              src={toApiUrl(book.imageUrl)}
              alt=""
              style={{
                width: 120,
                height: 120,
                objectFit: "cover",
                borderRadius: 12,
                border: "1px solid var(--border)",
              }}
            />
          </div>

          <form onSubmit={onSubmit} className="grid" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
            <div className="field" style={{ gridColumn: "span 2" }}>
              <label htmlFor="edit-title">Title</label>
              <input id="edit-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>

            <div className="field">
              <label htmlFor="edit-author">Author</label>
              <input id="edit-author" value={author} onChange={(e) => setAuthor(e.target.value)} required />
            </div>

            <div className="field">
              <label htmlFor="edit-price">Price</label>
              <input
                id="edit-price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                type="number"
                min="0"
                step="0.01"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="edit-category">Category</label>
              <input id="edit-category" value={category} onChange={(e) => setCategory(e.target.value)} required />
            </div>

            <div className="field">
              <label htmlFor="edit-condition">Condition</label>
              <select id="edit-condition" value={condition} onChange={(e) => setCondition(e.target.value)}>
                <option value="Excellent">Excellent</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
                <option value="Worn">Worn</option>
              </select>
            </div>

            <div className="field" style={{ gridColumn: "span 2" }}>
              <label htmlFor="edit-description">Description</label>
              <textarea id="edit-description" value={description} onChange={(e) => setDescription(e.target.value)} required />
            </div>

            <div className="field" style={{ gridColumn: "span 2" }}>
              <label htmlFor="edit-phone">Contact phone (shown on book page)</label>
              <input
                id="edit-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                type="tel"
                inputMode="tel"
                required
              />
            </div>

            <div className="field" style={{ gridColumn: "span 2" }}>
              <label htmlFor="edit-image">New book image (optional)</label>
              <input
                id="edit-image"
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
              <div className="meta">Leave empty to keep the current image. JPG/PNG/WEBP, max 2MB.</div>
            </div>

            <div className="row" style={{ gridColumn: "span 2", justifyContent: "space-between" }}>
              <button className="btn" type="button" onClick={() => navigate("/profile")} disabled={saving}>
                Cancel
              </button>
              <button className="btn primary" type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
