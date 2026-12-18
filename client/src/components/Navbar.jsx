
import { Link, NavLink } from "react-router-dom";
import {
  BookOpen,
  ShoppingCart,
  User,
  LogOut,
  ClipboardList,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-container">
        <Link to="/" className="brand">
          <BookOpen size={28} />
          <span>BookNest</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/books">Browse Books</NavLink>

          <NavLink to="/cart">
            <ShoppingCart size={17} />
            Cart
          </NavLink>

          {isAuthenticated && (
            <NavLink to="/rental-history">
              <ClipboardList size={17} />
              My Rentals
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <span className="nav-user">
                <User size={17} />
                {user?.name || "Account"}
              </span>

              <button className="nav-logout" onClick={logout}>
                <LogOut size={17} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-login">
                Login
              </Link>

              <Link to="/register" className="nav-register">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
