import { Link } from "react-router-dom";
import type { Book } from "../types";
import { toApiUrl } from "../utils/urls";

export function BookCard({
  book,
  onAddToCart,
  onMessageClick,
}: {
  book: Book;
  onAddToCart: (bookId: string) => Promise<void> | void;
  onMessageClick: (book: Book) => void;
}) {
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
          View full details →
        </div>
      </Link>

      <div className="row">
        <button className="btn green" type="button" onClick={() => onAddToCart(book._id)}>
          Add to cart
        </button>
        <button className="btn" type="button" onClick={() => onMessageClick(book)}>
          Message seller
        </button>
      </div>
    </div>
  );
}

