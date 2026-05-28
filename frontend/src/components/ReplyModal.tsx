import { useEffect, useState } from "react";

export function ReplyModal({
  open,
  recipientName,
  onClose,
  onSend,
  sending,
  error,
  contextLabel,
}: {
  open: boolean;
  recipientName: string;
  onClose: () => void;
  onSend: (content: string) => Promise<void>;
  sending: boolean;
  error: string | null;
  contextLabel?: string;
}) {
  const [content, setContent] = useState("");

  useEffect(() => {
    if (open) setContent("");
  }, [open]);

  if (!open) return null;

  async function submit() {
    const trimmed = content.trim();
    if (!trimmed) return;
    await onSend(trimmed);
  }

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal panel">
        <div className="modal-header">
          <div>
            <div style={{ fontWeight: 900 }}>Reply to {recipientName}</div>
            {contextLabel ? (
              <div className="muted" style={{ fontSize: 13 }}>
                {contextLabel}
              </div>
            ) : null}
          </div>
          <button className="btn" type="button" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="modal-body">
          <div className="field">
            <label htmlFor="reply-body">Your reply</label>
            <textarea
              id="reply-body"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your message..."
            />
          </div>
          {error ? <div style={{ marginTop: 12 }} className="alert error">{error}</div> : null}
        </div>

        <div className="modal-actions">
          <button className="btn" type="button" onClick={onClose} disabled={sending}>
            Cancel
          </button>
          <button className="btn primary" type="button" onClick={submit} disabled={sending}>
            {sending ? "Sending..." : "Send reply"}
          </button>
        </div>
      </div>
    </div>
  );
}
