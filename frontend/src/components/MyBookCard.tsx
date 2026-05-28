import { Link } from "react-router-dom";
import type { Book } from "../types";
import { toApiUrl } from "../utils/urls";

export function MyBookCard({ book, onDelete }: { book: Book; onDelete: (bookId: string) => Promise<void> }) {
  return (
    <div className="panel card">
      <Link to={`/books/${book._id}`} className="card-link">
        <img src={toApiUrl(book.imageUrl)} alt={book.title} />
        <div>
          <h3>{book.title}</h3>
          <div className="meta">
            {book.author} · <span className="badge">{book.category}</span>
          </div>
        </div>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div className="price">₹{book.price}</div>
          <div className="badge">{book.condition}</div>
        </div>
        <div className="meta" style={{ marginTop: 2 }}>
          {book.description.length > 110 ? `${book.description.slice(0, 110)}...` : book.description}
        </div>
        <div className="meta" style={{ marginTop: 8, fontWeight: 700 }}>
          View listing →
        </div>
      </Link>

      <div className="row">
        <Link className="btn green" to={`/edit-book/${book._id}`}>
          Edit listing
        </Link>
        <button className="btn danger" type="button" onClick={() => onDelete(book._id)}>
          Delete listing
        </button>
      </div>
    </div>
  );
}
