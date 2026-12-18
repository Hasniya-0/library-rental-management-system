
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  ShoppingBag,
  ArrowLeft,
  ShieldCheck,
  CalendarDays,
  CreditCard,
  CheckCircle2,
  Package,
  Mail,
  Clock,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const Checkout = () => {
  const { isAuthenticated, user } = useAuth();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null);
  const [emailSent, setEmailSent] = useState(false);

  // These values match the current server/.env configuration.
  const rentalFee = 500;
  const rentalDays = 14;

  useEffect(() => {
    const loadCart = async () => {
      try {
        if (!isAuthenticated) {
          setError("Please login before proceeding to checkout.");
          return;
        }

        const response = await api.get("/cart");
        setItems(response.data.items || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load your cart."
        );
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, [isAuthenticated]);

  const totalBooks = items.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const totalFee = totalBooks * rentalFee;

  const getBookTitle = (item) =>
    item.book?.title || item.title || "Book";

  const getBookAuthor = (item) =>
    item.book?.author || item.author || "Unknown author";

  const getBookId = (item) =>
    item.book?._id || item.bookId;

  const getCoverUrl = (item) => {
    const bookId = getBookId(item);
    const baseUrl = api.defaults.baseURL.replace(/\/api\/?$/, "");
    const hasCover = item.book?.coverImageId || item.coverImageId;

    return hasCover && bookId
      ? `${baseUrl}/api/books/${bookId}/cover`
      : null;
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-LK", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleConfirmRental = async () => {
    if (submitting || items.length === 0) return;

    setError("");
    setSubmitting(true);

    try {
      const response = await api.post("/rentals/checkout");

      setOrder(response.data.order);
      setEmailSent(Boolean(response.data.emailSent));
      setItems([]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Checkout failed. Please check your cart and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="checkout-page">
        <div className="checkout-loading">
          <div className="checkout-spinner"></div>
          <p>Preparing your checkout...</p>
        </div>
      </main>
    );
  }

  // Successful rental confirmation
  if (order) {
    return (
      <main className="checkout-page">
        <div className="checkout-container">
          <div className="checkout-success-card">
            <div className="checkout-success-icon">
              <CheckCircle2 size={55} />
            </div>

            <span className="checkout-eyebrow">
              BOOKNEST RENTAL
            </span>

            <h1>Rental Confirmed!</h1>

            <p className="checkout-success-description">
              Thank you for choosing BookNest. Your rental order
              has been successfully created.
            </p>

            <div className="checkout-order-id">
              <span>Order ID</span>
              <strong>{order._id}</strong>
            </div>

            <div className="checkout-success-details">
              <div>
                <CalendarDays size={21} />
                <span>Rental Date</span>
                <strong>{formatDate(order.rentalDate)}</strong>
              </div>

              <div>
                <Clock size={21} />
                <span>Return Due Date</span>
                <strong>{formatDate(order.dueDate)}</strong>
              </div>

              <div>
                <Package size={21} />
                <span>Total Books</span>
                <strong>{order.totalBooks}</strong>
              </div>

              <div>
                <CreditCard size={21} />
                <span>Total Rental Fee</span>
                <strong>
                  Rs. {Number(order.totalFee).toLocaleString("en-LK")}
                </strong>
              </div>
            </div>

            <div className="checkout-email-status">
              <Mail size={20} />
              <div>
                <strong>
                  {emailSent
                    ? "Confirmation email sent"
                    : "Rental confirmed, email not sent"}
                </strong>
                <p>
                  {emailSent
                    ? `A confirmation email was sent to ${user?.email || "your registered email"}.`
                    : "Your rental order is saved. Please check the server terminal for the email error."}
                </p>
              </div>
            </div>

            <div className="checkout-success-actions">
              <Link to="/books" className="checkout-primary-btn">
                Browse More Books
              </Link>
              <Link to="/" className="checkout-edit-cart">
                Back to Home
              </Link>
            </div>
          </div>

          <div className="checkout-footer">
            <BookOpen size={18} />
            <span>BookNest — Read. Discover. Grow.</span>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-header">
          <div>
            <span className="checkout-eyebrow">
              BOOKNEST RENTAL
            </span>
            <h1>Checkout</h1>
            <p>Review your rental details before continuing.</p>
          </div>

          <div className="checkout-secure">
            <ShieldCheck size={19} />
            <span>Secure Checkout</span>
          </div>
        </div>

        <Link to="/cart" className="checkout-back">
          <ArrowLeft size={17} />
          Back to Cart
        </Link>

        {error && (
          <div className="checkout-error">
            {error}

            {!isAuthenticated && (
              <Link to="/login">Login to continue</Link>
            )}
          </div>
        )}

        {isAuthenticated && items.length === 0 && !error && (
          <div className="checkout-empty">
            <div className="checkout-empty-icon">
              <ShoppingBag size={42} />
            </div>
            <h2>Your cart is empty</h2>
            <p>
              You haven't added any books to your rental cart yet.
            </p>
            <Link to="/books" className="checkout-primary-btn">
              Browse Books
            </Link>
          </div>
        )}

        {isAuthenticated && items.length > 0 && (
          <div className="checkout-layout">
            <div className="checkout-main">
              {/* Customer Information */}
              <section className="checkout-section">
                <div className="checkout-section-heading">
                  <div className="checkout-step-icon">
                    <span>01</span>
                  </div>
                  <div>
                    <h2>Customer Information</h2>
                    <p>Your account details</p>
                  </div>
                </div>

                <div className="checkout-customer">
                  <div className="checkout-avatar">
                    {(user?.name || "U").charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <h3>{user?.name || "Registered Customer"}</h3>
                    <p>{user?.email || "Your registered email"}</p>
                  </div>

                  <CheckCircle2
                    className="checkout-verified"
                    size={21}
                  />
                </div>
              </section>

              {/* Rental Items */}
              <section className="checkout-section">
                <div className="checkout-section-heading">
                  <div className="checkout-step-icon">
                    <span>02</span>
                  </div>
                  <div>
                    <h2>Rental Items</h2>
                    <p>
                      {totalBooks} {totalBooks === 1 ? "book" : "books"} selected
                    </p>
                  </div>
                </div>

                <div className="checkout-items">
                  {items.map((item) => {
                    const coverUrl = getCoverUrl(item);

                    return (
                      <div
                        className="checkout-item"
                        key={
                          item._id ||
                          `${getBookId(item)}-${item.format}`
                        }
                      >
                        <div className="checkout-item-cover">
                          {coverUrl ? (
                            <img
                              src={coverUrl}
                              alt={getBookTitle(item)}
                            />
                          ) : (
                            <BookOpen size={35} />
                          )}
                        </div>

                        <div className="checkout-item-info">
                          <h3>{getBookTitle(item)}</h3>
                          <p>by {getBookAuthor(item)}</p>
                          <span>{item.format}</span>
                        </div>

                        <div className="checkout-item-price">
                          <strong>
                            Rs. {(
                              Number(item.quantity) * rentalFee
                            ).toLocaleString("en-LK")}
                          </strong>
                          <span>Qty: {item.quantity}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Rental Details */}
              <section className="checkout-section">
                <div className="checkout-section-heading">
                  <div className="checkout-step-icon">
                    <span>03</span>
                  </div>
                  <div>
                    <h2>Rental Details</h2>
                    <p>Important information about your rental</p>
                  </div>
                </div>

                <div className="checkout-rental-details">
                  <div className="rental-detail-card">
                    <CalendarDays size={22} />
                    <div>
                      <span>Rental Duration</span>
                      <strong>{rentalDays} Days</strong>
                    </div>
                  </div>

                  <div className="rental-detail-card">
                    <Package size={22} />
                    <div>
                      <span>Rental Type</span>
                      <strong>Book Rental</strong>
                    </div>
                  </div>
                </div>

                <div className="checkout-info-note">
                  <ShieldCheck size={19} />
                  <p>
                    Your rental period begins when your order is
                    confirmed. Please return the books by the due date.
                  </p>
                </div>
              </section>

              {/* Payment Information */}
              <section className="checkout-section">
                <div className="checkout-section-heading">
                  <div className="checkout-step-icon">
                    <span>04</span>
                  </div>
                  <div>
                    <h2>Payment Information</h2>
                    <p>Payment method for this assignment</p>
                  </div>
                </div>

                <div className="checkout-payment">
                  <div className="checkout-payment-icon">
                    <CreditCard size={25} />
                  </div>
                  <div>
                    <h3>Mock Payment</h3>
                    <p>No real payment will be collected.</p>
                  </div>
                  <span className="mock-payment-label">Demo</span>
                </div>
              </section>
            </div>

            {/* Order Summary */}
            <aside className="checkout-summary">
              <div className="checkout-summary-header">
                <ShoppingBag size={21} />
                <h2>Order Summary</h2>
              </div>

              <div className="checkout-summary-content">
                <div className="checkout-summary-row">
                  <span>Total Books</span>
                  <strong>{totalBooks}</strong>
                </div>

                <div className="checkout-summary-row">
                  <span>Rental Fee per Book</span>
                  <strong>
                    Rs. {rentalFee.toLocaleString("en-LK")}
                  </strong>
                </div>

                <div className="checkout-summary-row">
                  <span>Rental Duration</span>
                  <strong>{rentalDays} Days</strong>
                </div>

                <div className="checkout-summary-divider"></div>

                <div className="checkout-summary-total">
                  <span>Total Rental Fee</span>
                  <strong>
                    Rs. {totalFee.toLocaleString("en-LK")}
                  </strong>
                </div>

                <p className="checkout-summary-note">
                  Final rental amount is based on the number of books
                  selected.
                </p>

                <div className="checkout-notice">
                  <ShieldCheck size={19} />
                  <span>
                    Your order will be confirmed after successful checkout.
                  </span>
                </div>

                <button
                  type="button"
                  className="checkout-confirm-btn"
                  onClick={handleConfirmRental}
                  disabled={submitting || items.length === 0}
                >
                  {submitting
                    ? "Processing Rental..."
                    : "Confirm Rental"}
                </button>

                <Link to="/cart" className="checkout-edit-cart">
                  Edit Your Cart
                </Link>
              </div>
            </aside>
          </div>
        )}

        <div className="checkout-footer">
          <BookOpen size={18} />
          <span>BookNest — Read. Discover. Grow.</span>
        </div>
      </div>
    </main>
  );
};

export default Checkout;
