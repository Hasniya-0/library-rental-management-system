
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  BookOpen,
  ShoppingCart,
  ArrowLeft,
  Minus,
  Plus,
  CheckCircle,
  Package,
  Layers,
  Tag,
  BookMarked,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const BookDetails = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();

  const [book, setBook] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const fetchBook = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(`/books/${id}`);
        setBook(response.data.book || response.data);
      } catch (err) {
        setError("Unable to load book details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [id]);

  const coverBaseUrl = api.defaults.baseURL.replace(/\/api\/?$/, "");

  const coverUrl = book?.coverImageId
    ? `${coverBaseUrl}/api/books/${book._id}/cover`
    : null;

  const handleAddToCart = async () => {
    setMessage("");
    setError("");

    if (!Number.isInteger(quantity) || quantity < 1) {
      setError("Please select a valid quantity.");
      return;
    }

    if (quantity > book.availableCopies) {
      setError("Selected quantity exceeds available copies.");
      return;
    }

    setAdding(true);

    try {
      if (isAuthenticated) {
        await api.post("/cart/items", {
          bookId: book._id,
          format: book.format,
          quantity,
        });
      } else {
        const guestCart = JSON.parse(
          localStorage.getItem("guestCart") || "[]"
        );

        const existingItem = guestCart.find(
          (item) =>
            item.bookId === book._id &&
            item.format === book.format
        );

        const existingQuantity = existingItem
          ? existingItem.quantity
          : 0;

        if (existingQuantity + quantity > book.availableCopies) {
          setError(
            `Only ${book.availableCopies} copies are currently available.`
          );
          setAdding(false);
          return;
        }

        if (existingItem) {
          existingItem.quantity += quantity;
        } else {
          guestCart.push({
            bookId: book._id,
            title: book.title,
            author: book.author,
            format: book.format,
            quantity,
          });
        }

        localStorage.setItem("guestCart", JSON.stringify(guestCart));
      }

      setMessage("Book added to your cart successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to add book to cart. Please try again."
      );
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="book-details-loading">
        <div className="loading-spinner"></div>
        <p>Loading book details...</p>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="book-details-loading">
        <BookOpen size={45} />
        <h2>Book not found</h2>
        <p>{error || "This book may no longer be available."}</p>
        <Link to="/books" className="details-back-button">
          <ArrowLeft size={17} /> Back to Books
        </Link>
      </div>
    );
  }

  return (
    <div className="book-details-page">
      <div className="book-details-container">
        <div className="book-details-topbar">
          <Link to="/books" className="details-back-link">
            <ArrowLeft size={17} />
            Back to Books
          </Link>

          <Link to="/cart" className="details-cart-link">
            <ShoppingCart size={19} />
            View Cart
          </Link>
        </div>

        <div className="book-details-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/books">Browse Books</Link>
          <span>/</span>
          <span>{book.title}</span>
        </div>

        <section className="book-details-card">
          <div className="book-details-image-section">
            <div className="book-details-image">
              {coverUrl ? (
                <img
                  src={coverUrl}
                  alt={book.title}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    e.currentTarget.nextElementSibling.style.display = "flex";
                  }}
                />
              ) : null}

              <div
                className="book-cover-placeholder"
                style={{ display: coverUrl ? "none" : "flex" }}
              >
                <BookOpen size={75} />
                <span>No cover image available</span>
              </div>
            </div>

            <div className="book-image-caption">
              <BookMarked size={16} />
              <span>Discover your next great read</span>
            </div>
          </div>

          <div className="book-details-content">
            <div className="book-details-category">
              <Tag size={15} />
              {book.category}
            </div>

            <h1>{book.title}</h1>

            <p className="book-details-author">
              Written by <strong>{book.author}</strong>
            </p>

            <div className="book-details-divider"></div>

            <div className="book-description-section">
              <h3>About this book</h3>
              <p>{book.description || "No description available."}</p>
            </div>

            <div className="book-details-info-grid">
              <div className="book-info-item">
                <div className="book-info-icon">
                  <Layers size={19} />
                </div>
                <div>
                  <span>Category</span>
                  <strong>{book.category}</strong>
                </div>
              </div>

              <div className="book-info-item">
                <div className="book-info-icon">
                  <BookOpen size={19} />
                </div>
                <div>
                  <span>Format</span>
                  <strong>{book.format}</strong>
                </div>
              </div>

              <div className="book-info-item">
                <div className="book-info-icon">
                  <Package size={19} />
                </div>
                <div>
                  <span>Availability</span>
                  <strong>
                    {book.availableCopies > 0
                      ? `${book.availableCopies} copies`
                      : "Out of stock"}
                  </strong>
                </div>
              </div>
            </div>

            <div className="book-details-divider"></div>

            {book.availableCopies > 0 ? (
              <div className="book-purchase-section">
                <div className="quantity-section">
                  <label>Quantity</label>

                  <div className="quantity-control">
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((prev) => Math.max(1, prev - 1))
                      }
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={16} />
                    </button>

                    <span>{quantity}</span>

                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((prev) =>
                          Math.min(book.availableCopies, prev + 1)
                        )
                      }
                      disabled={quantity >= book.availableCopies}
                      aria-label="Increase quantity"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <small>{book.availableCopies} copies available</small>
                </div>

                <button
                  className="book-add-cart-button"
                  onClick={handleAddToCart}
                  disabled={adding}
                >
                  <ShoppingCart size={19} />
                  {adding ? "Adding..." : "Add to Cart"}
                </button>
              </div>
            ) : (
              <div className="book-unavailable-message">
                This book is currently unavailable.
              </div>
            )}

            {message && (
              <div className="book-details-success">
                <CheckCircle size={18} />
                {message}
                <Link to="/cart">View Cart</Link>
              </div>
            )}

            {error && (
              <div className="book-details-error">
                {error}
              </div>
            )}
          </div>
        </section>

        <div className="book-details-footer">
          <BookOpen size={18} />
          <span>Find your next favourite book with BookNest.</span>
        </div>
      </div>
    </div>
  );
};

export default BookDetails;
