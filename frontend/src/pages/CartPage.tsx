import { useEffect, useMemo, useState } from "react";
import { client } from "../api/client";
import type { Cart } from "../types";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { CartItemRow } from "../components/CartItemRow";

export function CartPage() {
  const [cart, setCart] = useState<Cart>({ user: "", items: [] });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const total = useMemo(() => cart.items.reduce((sum, i) => sum + i.book.price * i.quantity, 0), [cart.items]);

  async function loadCart() {
    setLoading(true);
    setError(null);
    try {
      const res = await client.get("/api/cart");
      setCart(res.data?.cart || { user: "", items: [] });
    } catch {
      setError("Failed to load cart.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function removeFromCart(bookId: string) {
    setRemovingId(bookId);
    setError(null);
    try {
      const res = await client.delete(`/api/cart/items/${bookId}`);
      setCart(res.data?.cart || { user: "", items: [] });
    } catch {
      setError("Could not remove item.");
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <div className="container">
      <div className="panel">
        <div className="panel-inner">
          <h1 className="title">Your cart</h1>
          <p className="subtitle">Items you plan to buy.</p>
        </div>
      </div>

      <div className="spacer" />

      {loading ? <LoadingSpinner label="Loading cart..." /> : null}
      {error ? <ErrorBanner message={error} /> : null}

      {!loading && cart.items.length === 0 && !error ? (
        <div className="panel">
          <div className="panel-inner">
            <h2 className="title">Cart is empty</h2>
            <p className="subtitle">Add some books from the Home page.</p>
          </div>
        </div>
      ) : null}

      {cart.items.length ? (
        <div className="grid" style={{ gridTemplateColumns: "1.3fr 0.7fr", gap: 14, alignItems: "start" }}>
          <div className="panel">
            <div className="panel-inner">
              <div className="list">
                {cart.items.map((item) => (
                  <div key={item.book._id} style={{ opacity: removingId === item.book._id ? 0.7 : 1 }}>
                    <CartItemRow item={item} onRemove={removeFromCart} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-inner">
              <div className="title" style={{ fontSize: 18 }}>
                Total
              </div>
              <div style={{ marginTop: 8, fontWeight: 950, fontSize: 26, color: "#e9d5ff" }}>₹{total}</div>
              <div className="spacer" />
              <div className="meta">Checkout is not implemented in this starter.</div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

