import type { Book } from "../types";
import { BookCard } from "./BookCard";

export function BookGrid({
  books,
  onAddToCart,
  onMessageClick,
}: {
  books: Book[];
  onAddToCart: (bookId: string) => Promise<void>;
  onMessageClick: (book: Book) => void;
}) {
  if (!books.length) {
    return (
      <div className="panel">
        <div className="panel-inner">
          <h2 className="title">No books found</h2>
          <p className="subtitle">Try a different search term or category.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid books">
      {books.map((b) => (
        <BookCard key={b._id} book={b} onAddToCart={onAddToCart} onMessageClick={onMessageClick} />
      ))}
    </div>
  );
}

