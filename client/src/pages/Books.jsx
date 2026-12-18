
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  BookOpen,
  SlidersHorizontal,
  ArrowRight,
  X,
} from "lucide-react";
import api from "../services/api";

const Books = () => {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [format, setFormat] = useState("");
  const [availability, setAvailability] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      setError("");

      try {
        const params = { page: 1, limit: 50 };

        if (search.trim()) params.search = search.trim();
        if (category) params.category = category;
        if (format) params.format = format;
        if (availability) params.available = availability;

        const response = await api.get("/books", { params });
        setBooks(response.data.books || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load books. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchBooks, 300);
    return () => clearTimeout(timer);
  }, [search, category, format, availability]);

  const coverBaseUrl = api.defaults.baseURL.replace(/\/$/, "");

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setFormat("");
    setAvailability("");
  };

  const hasFilters = search || category || format || availability;

  return (
    <main className="books-page">
      {/* Hero Section */}
      <section className="books-hero">
        <div className="books-hero-inner">
          <div className="books-hero-content">
            <span className="books-eyebrow">
              YOUR NEXT GREAT READ
            </span>

            <h1>
              Find Your Next
              <span> Favourite Book.</span>
            </h1>

            <p>
              Explore our collection of stories, knowledge and inspiration.
              Your next great read is waiting for you.
            </p>

            <div className="books-search">
              <Search size={21} />

              <input
                type="text"
                placeholder="Search by title, author or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search books"
              />

              {search && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <div className="books-hero-note">
              Discover something worth reading.
            </div>
          </div>

          <div className="books-hero-art">
            <div className="hero-art-circle">
              <BookOpen size={100} strokeWidth={1.2} />
            </div>

            <div className="hero-art-label">
              <span>BOOKNEST</span>
              <strong>Read. Discover. Grow.</strong>
            </div>
          </div>
        </div>
      </section>

      {/* Collection Section */}
      <section className="books-content">
        <div className="books-heading">
          <div>
            <span className="books-section-label">
              DISCOVER YOUR NEXT READ
            </span>

            <h2>Our Collection</h2>

            <p>Browse books available in our library.</p>
          </div>

          <div className="book-count">
            <BookOpen size={19} />
            <span>
              {books.length} {books.length === 1 ? "Book" : "Books"}
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="books-filters">
          <div className="filter-heading">
            <div className="filter-icon">
              <SlidersHorizontal size={19} />
            </div>

            <div>
              <h3>Filter Books</h3>
              <p>Find exactly what you're looking for.</p>
            </div>
          </div>

          <div className="filter-controls">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="">All Categories</option>
              <option value="Fiction">Fiction</option>
              <option value="Non-Fiction">Non-Fiction</option>
              <option value="Academic">Academic</option>
              <option value="Comics">Comics</option>
            </select>

            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              aria-label="Filter by format"
            >
              <option value="">All Formats</option>
              <option value="Hardcover">Hardcover</option>
              <option value="Paperback">Paperback</option>
              <option value="E-Book">E-Book</option>
            </select>

            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              aria-label="Filter by availability"
            >
              <option value="">All Availability</option>
              <option value="true">Available</option>
              <option value="false">Unavailable</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                className="clear-filters"
                onClick={clearFilters}
              >
                <X size={16} />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="books-message">
            <div className="books-spinner"></div>
            <p>Loading your books...</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="books-message error-message">
            <p>{error}</p>

            <button onClick={() => window.location.reload()}>
              Try Again
            </button>
          </div>
        )}

        {/* Empty Results */}
        {!loading && !error && books.length === 0 && (
          <div className="books-empty">
            <div className="empty-icon">
              <BookOpen size={42} />
            </div>

            <h3>No books found</h3>

            <p>
              We couldn't find any books matching your search.
              Try changing your search or filters.
            </p>

            <button onClick={clearFilters}>
              Clear All Filters
            </button>
          </div>
        )}

        {/* Book Grid */}
        {!loading && !error && books.length > 0 && (
          <div className="books-grid">
            {books.map((book) => (
              <article className="book-card" key={book._id}>
                <Link
                  to={`/books/${book._id}`}
                  className="book-cover"
                >
                  {book.coverImageId ? (
                    <img
                      src={`${coverBaseUrl}/books/${book._id}/cover`}
                      alt={`${book.title} book cover`}
                      loading="lazy"
                    />
                  ) : (
                    <div className="book-no-cover">
                      <BookOpen size={55} strokeWidth={1.3} />
                      <span>Cover coming soon</span>
                    </div>
                  )}

                  <span className="book-cover-action">
                    View Book <ArrowRight size={15} />
                  </span>
                </Link>

                <div className="book-card-content">
                  <div className="book-card-top">
                    <span className="book-category">
                      {book.category}
                    </span>
                  </div>

                  <h3>{book.title}</h3>

                  <p className="book-author">
                    by {book.author}
                  </p>

                  <div className="book-meta">
                    <span className="book-format">
                      {book.format}
                    </span>

                    <span
                      className={
                        book.availableCopies > 0
                          ? "availability available"
                          : "availability unavailable"
                      }
                    >
                      <span className="availability-dot"></span>

                      {book.availableCopies > 0
                        ? "Available"
                        : "Unavailable"}
                    </span>
                  </div>

                  <div className="book-card-bottom">
                    <span className="copies-text">
                      {book.availableCopies}{" "}
                      {book.availableCopies === 1 ? "copy" : "copies"}
                    </span>

                    <Link
                      to={`/books/${book._id}`}
                      className="book-details-link"
                    >
                      View Details
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default Books;
