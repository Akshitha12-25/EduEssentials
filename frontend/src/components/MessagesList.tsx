import { useState } from "react";
import { client } from "../api/client";
import type { Message } from "../types";
import { getUserId } from "../utils/userId";
import { ReplyModal } from "./ReplyModal";

function otherParty(m: Message, currentUserId: string): { id: string; name: string } | null {
  const fromId = getUserId(m.fromUser);
  const toId = getUserId(m.toUser);
  if (!fromId || !toId) return null;
  if (fromId === currentUserId) {
    return { id: toId, name: m.toUser?.name || "User" };
  }
  return { id: fromId, name: m.fromUser?.name || "User" };
}

export function MessagesList({
  messages,
  currentUserId,
  onAfterReply,
}: {
  messages: Message[];
  currentUserId: string;
  onAfterReply?: () => void;
}) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyTarget, setReplyTarget] = useState<Message | null>(null);
  const [replyOther, setReplyOther] = useState<{ id: string; name: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);

  function openReply(m: Message) {
    const other = otherParty(m, currentUserId);
    if (!other) return;
    setReplyTarget(m);
    setReplyOther(other);
    setReplyError(null);
    setReplyOpen(true);
  }

  async function sendReply(content: string) {
    if (!replyOther) return;
    setSending(true);
    setReplyError(null);
    try {
      const bookId = replyTarget?.book?._id;
      await client.post("/api/messages/reply", {
        toUserId: replyOther.id,
        content,
        ...(bookId ? { bookId } : {}),
      });
      setReplyOpen(false);
      setReplyTarget(null);
      setReplyOther(null);
      onAfterReply?.();
    } catch {
      setReplyError("Failed to send reply.");
    } finally {
      setSending(false);
    }
  }

  if (!messages.length) {
    return (
      <div className="panel">
        <div className="panel-inner">
          <h2 className="title">No messages yet</h2>
          <p className="subtitle">Send a message from a book listing to start a conversation.</p>
        </div>
      </div>
    );
  }

  const contextLabel =
    replyTarget?.book?.title != null ? `Thread: ${replyTarget.book.title}` : undefined;

  return (
    <>
      <div className="list">
        {messages.map((m) => {
          const other = otherParty(m, currentUserId);
          return (
            <div key={m._id} className="list-item">
              <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 900 }}>
                  {m.fromUser?.name || "User"}{" "}
                  <span className="muted" style={{ fontWeight: 650 }}>
                    → {m.toUser?.name || "User"}
                  </span>
                </div>
                <div className="meta">
                  {m.book ? (
                    <>
                      Regarding <span className="badge">{m.book.title}</span>
                    </>
                  ) : (
                    "Direct message"
                  )}
                </div>
                <div style={{ lineHeight: 1.45 }}>{m.content}</div>
                {other ? (
                  <div className="row" style={{ marginTop: 8 }}>
                    <button className="btn green" type="button" onClick={() => openReply(m)}>
                      Reply to {other.name}
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="muted" style={{ fontSize: 12, textAlign: "right", whiteSpace: "nowrap" }}>
                {new Date(m.createdAt).toLocaleString()}
              </div>
            </div>
          );
        })}
      </div>

      <ReplyModal
        open={replyOpen}
        recipientName={replyOther?.name || ""}
        contextLabel={contextLabel}
        onClose={() => {
          setReplyOpen(false);
          setReplyTarget(null);
          setReplyOther(null);
          setReplyError(null);
        }}
        onSend={sendReply}
        sending={sending}
        error={replyError}
      />
    </>
  );
}
