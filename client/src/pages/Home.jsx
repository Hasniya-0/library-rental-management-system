
import { Link } from "react-router-dom";
import {
  BookOpen,
  Search,
  ShoppingCart,
  ArrowRight,
  BookMarked,
  Clock,
  Library,
} from "lucide-react";

const Home = () => {
  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-hero-container">
          <div className="home-hero-content">
            <span className="home-eyebrow">
              <BookOpen size={16} />
              WELCOME TO BOOKNEST
            </span>

            <h1>
              Every great journey
              <br />
              begins with a <span>book.</span>
            </h1>

            <p>
              Discover stories, explore new ideas and enjoy reading.
              Find your next favourite book in our library and rent it
              with just a few clicks.
            </p>

            <div className="home-hero-actions">
              <Link to="/books" className="home-primary-btn">
                <Search size={18} />
                Explore Books
                <ArrowRight size={17} />
              </Link>

              <Link to="/cart" className="home-secondary-btn">
                <ShoppingCart size={18} />
                View Cart
              </Link>
            </div>

            <div className="home-trust">
              <BookMarked size={18} />
              <span>Find your next favourite read today.</span>
            </div>
          </div>

          <div className="home-hero-visual">
            <div className="home-book-art">
              <div className="home-book-icon">
                <Library size={100} strokeWidth={1.2} />
              </div>
              <span>READ. EXPLORE. REPEAT.</span>
            </div>
            <div className="home-floating-note">
              <BookOpen size={20} />
              <div>
                <strong>Explore more</strong>
                <small>Your next story awaits</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="home-features">
        <div className="home-section-heading">
          <span>WHY BOOKNEST?</span>
          <h2>A better way to enjoy books</h2>
          <p>Everything you need for a convenient reading experience.</p>
        </div>

        <div className="home-feature-grid">
          <article className="home-feature-card">
            <div className="home-feature-icon">
              <BookOpen size={25} />
            </div>
            <h3>Explore a Collection</h3>
            <p>
              Browse books across fiction, non-fiction, academic
              and comics categories.
            </p>
          </article>

          <article className="home-feature-card">
            <div className="home-feature-icon">
              <Search size={25} />
            </div>
            <h3>Find Books Easily</h3>
            <p>
              Search by book title, author or description and
              filter the collection.
            </p>
          </article>

          <article className="home-feature-card">
            <div className="home-feature-icon">
              <Clock size={25} />
            </div>
            <h3>Simple Renting</h3>
            <p>
              Choose your books and enjoy a straightforward
              rental experience.
            </p>
          </article>
        </div>
      </section>

      <section className="home-cta">
        <div>
          <h2>Ready to find your next read?</h2>
          <p>Explore our collection and discover something new.</p>
        </div>
        <Link to="/books">
          Browse Collection <ArrowRight size={18} />
        </Link>
      </section>
    </main>
  );
};

export default Home;
