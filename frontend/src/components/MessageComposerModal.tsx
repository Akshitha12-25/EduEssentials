import { useEffect, useState } from "react";
import type { Book } from "../types";

export function MessageComposerModal({
  open,
  book,
  onClose,
  onSend,
  sending,
  error,
}: {
  open: boolean;
  book: Book | null;
  onClose: () => void;
  onSend: (payload: { bookId: string; content: string }) => Promise<void>;
  sending: boolean;
  error: string | null;
}) {
  const [content, setContent] = useState("");

  useEffect(() => {
    if (open) setContent("");
  }, [open]);

  if (!open || !book) return null;

  async function submit() {
    const trimmed = content.trim();
    if (!trimmed) return;
    if (!book) return;
    await onSend({ bookId: book._id, content: trimmed });
  }

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal panel">
        <div className="modal-header">
          <div>
            <div style={{ fontWeight: 900 }}>Message seller</div>
            <div className="muted" style={{ fontSize: 13 }}>
              {book.title}
            </div>
          </div>
          <button className="btn" type="button" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="modal-body">
          <div className="field">
            <label htmlFor="message">Your message</label>
            <textarea
              id="message"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="e.g., Is this book available? What condition is it in?"
            />
          </div>

          {error ? <div style={{ marginTop: 12 }} className="alert error">{error}</div> : null}
        </div>

        <div className="modal-actions">
          <button className="btn" type="button" onClick={onClose} disabled={sending}>
            Cancel
          </button>
          <button className="btn primary" type="button" onClick={submit} disabled={sending}>
            {sending ? "Sending..." : "Send message"}
          </button>
        </div>
      </div>
    </div>
  );
}

