import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { client } from "../api/client";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { ErrorBanner } from "../components/ErrorBanner";

export function AddBookPage() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [price, setPrice] = useState<string>("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("Good");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!imageFile) throw new Error("Please choose an image.");
      const fd = new FormData();
      fd.append("title", title);
      fd.append("author", author);
      fd.append("price", price);
      fd.append("category", category);
      fd.append("condition", condition);
      fd.append("description", description);
      fd.append("phone", phone.trim());
      fd.append("image", imageFile);

      await client.post("/api/books", fd);

      navigate("/profile");
    } catch {
      setError("Failed to add book. Please check your inputs and image type/size.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <div className="panel">
        <div className="panel-inner">
          <h1 className="title">Add a book for sale</h1>
          <p className="subtitle">Upload an image and fill in the details.</p>

          <div className="spacer" />

          {loading ? <LoadingSpinner label="Uploading..." /> : null}
          {error ? <ErrorBanner message={error} /> : null}

          <form onSubmit={onSubmit} className="grid" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
            <div className="field" style={{ gridColumn: "span 2" }}>
              <label htmlFor="title">Title</label>
              <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>

            <div className="field">
              <label htmlFor="author">Author</label>
              <input id="author" value={author} onChange={(e) => setAuthor(e.target.value)} required />
            </div>

            <div className="field">
              <label htmlFor="price">Price</label>
              <input id="price" value={price} onChange={(e) => setPrice(e.target.value)} type="number" min="0" step="0.01" required />
            </div>

            <div className="field">
              <label htmlFor="category">Category</label>
              <input id="category" value={category} onChange={(e) => setCategory(e.target.value)} required />
            </div>

            <div className="field">
              <label htmlFor="condition">Condition</label>
              <select id="condition" value={condition} onChange={(e) => setCondition(e.target.value)}>
                <option value="Excellent">Excellent</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
                <option value="Worn">Worn</option>
              </select>
            </div>

            <div className="field" style={{ gridColumn: "span 2" }}>
              <label htmlFor="description">Description</label>
              <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} required />
            </div>

            <div className="field" style={{ gridColumn: "span 2" }}>
              <label htmlFor="phone">Your phone number (shown to buyers on the book page)</label>
              <input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                type="tel"
                inputMode="tel"
                placeholder="e.g., +91 98765 43210"
                required
              />
            </div>

            <div className="field" style={{ gridColumn: "span 2" }}>
              <label htmlFor="image">Book image</label>
              <input
                id="image"
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                required
              />
              <div className="meta">Accepted: JPG/PNG/WEBP. Max size: 2MB.</div>
            </div>

            <div className="row" style={{ gridColumn: "span 2", justifyContent: "space-between" }}>
              <button className="btn" type="button" onClick={() => navigate("/profile")} disabled={loading}>
                Cancel
              </button>
              <button className="btn primary" type="submit" disabled={loading}>
                {loading ? "Adding..." : "Add book"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

