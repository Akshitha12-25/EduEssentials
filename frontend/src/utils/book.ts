import type { Book, SellerSummary } from "../types";

/** `seller` is an ObjectId string from list APIs, or a populated object from detail/edit load. */
export function getSellerId(book: Book): string {
  const s = book.seller;
  if (typeof s === "object" && s !== null && "_id" in s) {
    return String((s as SellerSummary)._id);
  }
  return String(s);
}
