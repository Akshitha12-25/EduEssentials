import { Link } from "react-router-dom";
import type { CartItem } from "../types";
import { toApiUrl } from "../utils/urls";

export function CartItemRow({
  item,
  onRemove,
}: {
  item: CartItem;
  onRemove: (bookId: string) => Promise<void>;
}) {
  return (
    <div className="list-item">
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <img
          src={toApiUrl(item.book.imageUrl)}
          alt={item.book.title}
          style={{
            width: 76,
            height: 76,
            borderRadius: 12,
            objectFit: "cover",
            border: "1px solid var(--border)",
          }}
        />
        <div>
          <Link to={`/books/${item.book._id}`} style={{ fontWeight: 900, textDecoration: "underline" }}>
            {item.book.title}
          </Link>
          <div className="meta">
            {item.book.author} · <span className="badge">{item.book.category}</span>
          </div>
        </div>
      </div>

      <div style={{ textAlign: "right", display: "flex", flexDirection: "column", gap: 6 }}>
        <div className="price">
          ₹{item.book.price} <span className="muted">x {item.quantity}</span>
        </div>
        <button className="btn danger" type="button" onClick={() => onRemove(item.book._id)}>
          Remove
        </button>
      </div>
    </div>
  );
}

