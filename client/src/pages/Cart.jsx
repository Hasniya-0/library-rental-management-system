
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  BookOpen,
  ShoppingBag,
  ShieldCheck,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const Cart = () => {
  const { isAuthenticated } = useAuth();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState("");

  const coverBaseUrl = api.defaults.baseURL.replace(/\/$/, "");

  const loadCart = async () => {
    setLoading(true);
    setError("");

    try {
      if (isAuthenticated) {
        const response = await api.get("/cart");
        setItems(response.data.items || []);
      } else {
        const guestCart = JSON.parse(
          localStorage.getItem("guestCart") || "[]"
        );
        setItems(guestCart);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your cart."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, [isAuthenticated]);

  const updateQuantity = async (item, quantity) => {
    if (quantity < 1) return;

    const itemKey = item._id || `${item.bookId}-${item.format}`;
    setUpdating(itemKey);
    setError("");

    try {
      if (isAuthenticated) {
        await api.put(`/cart/items/${item._id}`, { quantity });
      } else {
        const updatedItems = items.map((cartItem) =>
          cartItem.bookId === item.bookId &&
          cartItem.format === item.format
            ? { ...cartItem, quantity }
            : cartItem
        );

        localStorage.setItem("guestCart", JSON.stringify(updatedItems));
        setItems(updatedItems);
      }

      if (isAuthenticated) {
        await loadCart();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update quantity."
      );
    } finally {
      setUpdating("");
    }
  };

  const removeItem = async (item) => {
    const itemKey = item._id || `${item.bookId}-${item.format}`;
    setUpdating(itemKey);
    setError("");

    try {
      if (isAuthenticated) {
        await api.delete(`/cart/items/${item._id}`);
        await loadCart();
      } else {
        const updatedItems = items.filter(
          (cartItem) =>
            !(
              cartItem.bookId === item.bookId &&
              cartItem.format === item.format
            )
        );

        localStorage.setItem("guestCart", JSON.stringify(updatedItems));
        setItems(updatedItems);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to remove this book."
      );
    } finally {
      setUpdating("");
    }
  };

  const totalItems = items.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  if (loading) {
    return (
      <main className="cart-page">
        <div className="cart-loading">
          <div className="cart-spinner"></div>
          <p>Loading your cart...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="cart-page">
      <section className="cart-hero">
        <div className="cart-hero-inner">
          <div>
            <span className="cart-eyebrow">
              <ShoppingBag size={16} />
              YOUR BOOKNEST COLLECTION
            </span>
            <h1>My Shopping Cart</h1>
            <p>
              Review your selected books before proceeding to checkout.
            </p>
          </div>

          <div className="cart-hero-icon">
            <ShoppingCart size={54} />
          </div>
        </div>
      </section>

      <section className="cart-content">
        <div className="cart-heading">
          <div>
            <span className="cart-section-label">YOUR SELECTION</span>
            <h2>Shopping Cart</h2>
            <p>
              {totalItems} {totalItems === 1 ? "book" : "books"} selected
            </p>
          </div>

          <Link to="/books" className="cart-continue-top">
            <BookOpen size={17} />
            Continue Shopping
          </Link>
        </div>

        {error && (
          <div className="cart-error">
            {error}
          </div>
        )}

        {items.length === 0 ? (
          <div className="cart-empty">
            <div className="cart-empty-icon">
              <ShoppingCart size={48} />
            </div>
            <h2>Your cart is empty</h2>
            <p>
              Looks like you haven't added any books yet.
              Explore our collection and find your next great read.
            </p>
            <Link to="/books" className="cart-primary-btn">
              Explore Books
              <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items-section">
              <div className="cart-list-heading">
                <h3>Selected Books</h3>
                <span>{items.length} items</span>
              </div>

              <div className="cart-items-list">
                {items.map((item) => {
                  const book = item.book;
                  const bookId = book?._id || item.bookId;
                  const title = book?.title || item.title || "Book";
                  const author = book?.author || item.author || "Unknown author";
                  const availableCopies = book?.availableCopies;
                  const itemKey = item._id || `${item.bookId}-${item.format}`;
                  const coverExists = Boolean(book?.coverImageId || item.coverImageId);

                  return (
                    <article
                      className="cart-item"
                      key={itemKey}
                    >
                      <Link
                        to={`/books/${bookId}`}
                        className="cart-item-cover"
                      >
                        {coverExists ? (
                          <img
                            src={`${coverBaseUrl}/books/${bookId}/cover`}
                            alt={`${title} cover`}
                          />
                        ) : (
                          <div className="cart-cover-placeholder">
                            <BookOpen size={35} />
                          </div>
                        )}
                      </Link>

                      <div className="cart-item-details">
                        <span className="cart-item-format">
                          {item.format}
                        </span>

                        <Link
                          to={`/books/${bookId}`}
                          className="cart-item-title"
                        >
                          {title}
                        </Link>

                        <p className="cart-item-author">
                          by {author}
                        </p>

                        <div className="cart-item-mobile-controls">
                          <div className="quantity-control">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item, Number(item.quantity) - 1)
                              }
                              disabled={
                                Number(item.quantity) <= 1 ||
                                updating === itemKey
                              }
                              aria-label="Decrease quantity"
                            >
                              <Minus size={14} />
                            </button>

                            <span>{item.quantity}</span>

                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item, Number(item.quantity) + 1)
                              }
                              disabled={
                                updating === itemKey ||
                                (Number.isFinite(availableCopies) &&
                                  Number(item.quantity) >= availableCopies)
                              }
                              aria-label="Increase quantity"
                            >
                              <Plus size={14} />
                            </button>
                          </div>

                          <button
                            type="button"
                            className="cart-remove-btn"
                            onClick={() => removeItem(item)}
                            disabled={updating === itemKey}
                          >
                            <Trash2 size={15} />
                            Remove
                          </button>
                        </div>
                      </div>

                      <div className="cart-item-actions">
                        <span className="quantity-label">Quantity</span>

                        <div className="quantity-control">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item, Number(item.quantity) - 1)
                            }
                            disabled={
                              Number(item.quantity) <= 1 ||
                              updating === itemKey
                            }
                            aria-label="Decrease quantity"
                          >
                            <Minus size={14} />
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item, Number(item.quantity) + 1)
                            }
                            disabled={
                              updating === itemKey ||
                              (Number.isFinite(availableCopies) &&
                                Number(item.quantity) >= availableCopies)
                            }
                            aria-label="Increase quantity"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <button
                          type="button"
                          className="cart-remove-btn"
                          onClick={() => removeItem(item)}
                          disabled={updating === itemKey}
                        >
                          <Trash2 size={15} />
                          Remove
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              <Link to="/books" className="cart-continue-bottom">
                <ArrowRight size={16} />
                Continue browsing books
              </Link>
            </div>

            <aside className="cart-summary">
              <h3>Order Summary</h3>

              <div className="summary-row">
                <span>Different books</span>
                <strong>{items.length}</strong>
              </div>

              <div className="summary-row">
                <span>Total quantity</span>
                <strong>{totalItems}</strong>
              </div>

              <div className="summary-divider"></div>

              <div className="summary-note">
                <ShieldCheck size={19} />
                <p>
                  Your rental period is 14 days. Final rental charges
                  will be shown during checkout.
                </p>
              </div>

              <Link to="/checkout" className="cart-checkout-btn">
                Proceed to Checkout
                <ArrowRight size={18} />
              </Link>

              <p className="cart-secure-note">
                <ShieldCheck size={14} />
                Secure checkout
              </p>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
};

export default Cart;
