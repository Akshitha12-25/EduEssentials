export type ApiSuccess<T> = { success: true; data: T } | { success: true; [key: string]: any };
export type ApiError = { success: false; error: string };

/** API may return `id` (auth) or `_id` (Mongoose populate). */
export type User = {
  id?: string;
  _id?: string;
  name: string;
  email: string;
};

/** Populated on book detail API */
export type SellerSummary = {
  _id: string;
  name: string;
  email: string;
};

export type Book = {
  _id: string;
  seller: string | SellerSummary;
  title: string;
  author: string;
  price: number;
  category: string;
  condition: string;
  description: string;
  /** Omitted on public list API; present on detail & your listings */
  phone?: string;
  imageUrl: string;
};

export type CartItem = {
  book: Book;
  quantity: number;
};

export type Cart = {
  user: string;
  items: CartItem[];
};

export type Message = {
  _id: string;
  fromUser: User;
  toUser: User;
  book?: Book;
  content: string;
  createdAt: string;
};

