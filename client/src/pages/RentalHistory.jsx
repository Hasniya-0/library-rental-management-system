
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  CalendarDays,
  Clock,
  Package,
  ArrowLeft,
  ShoppingBag,
} from "lucide-react";
import api from "../services/api";

const RentalHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRentalHistory = async () => {
      try {
        const response = await api.get("/rentals/history");
        setOrders(response.data.orders || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your rental history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRentalHistory();
  }, []);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-LK", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  if (loading) {
    return <div className="history-message">Loading rental history...</div>;
  }

  if (error) {
    return <div className="history-message history-error">{error}</div>;
  }

  return (
    <div className="history-page">
      <div className="history-container">
        <Link to="/books" className="history-back">
          <ArrowLeft size={18} />
          Continue browsing
        </Link>

        <div className="history-heading">
          <div>
            <p className="history-eyebrow">YOUR ACCOUNT</p>
            <h1>Rental History</h1>
            <p>View all your previous book rentals and due dates.</p>
          </div>

          <div className="history-count">
            <Package size={22} />
            <span>{orders.length} Orders</span>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="history-empty">
            <BookOpen size={48} />
            <h2>No rentals yet</h2>
            <p>Your rental orders will appear here after checkout.</p>
            <Link to="/books" className="history-browse-btn">
              <ShoppingBag size={18} />
              Browse Books
            </Link>
          </div>
        ) : (
          <div className="history-list">
            {orders.map((order) => (
              <div className="history-card" key={order._id}>
                <div className="history-card-header">
                  <div>
                    <span className="history-order-label">ORDER ID</span>
                    <p className="history-order-id">{order._id}</p>
                  </div>

                  <span className={`history-status ${order.status.toLowerCase()}`}>
                    {order.status}
                  </span>
                </div>

                <div className="history-dates">
                  <div>
                    <CalendarDays size={17} />
                    <span>
                      Rented: <strong>{formatDate(order.rentalDate)}</strong>
                    </span>
                  </div>

                  <div>
                    <Clock size={17} />
                    <span>
                      Due date: <strong>{formatDate(order.dueDate)}</strong>
                    </span>
                  </div>
                </div>

                <div className="history-books">
                  {order.items.map((item, index) => (
                    <div className="history-book" key={`${order._id}-${index}`}>
                      <div className="history-book-icon">
                        <BookOpen size={22} />
                      </div>

                      <div className="history-book-info">
                        <h3>{item.book?.title || "Book unavailable"}</h3>
                        <p>{item.book?.author || "Unknown author"}</p>
                        <span>
                          {item.format} · Quantity: {item.quantity}
                        </span>
                      </div>

                      <strong className="history-book-fee">
                        Rs. {(item.quantity * item.rentalFee).toLocaleString("en-LK")}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="history-card-footer">
                  <span>{order.totalBooks} Books</span>
                  <div>
                    <span>Total Rental Fee</span>
                    <strong>Rs. {order.totalFee.toLocaleString("en-LK")}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RentalHistory;
