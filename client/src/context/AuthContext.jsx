
import { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext();

const mergeGuestCart = async () => {
  const guestCart = JSON.parse(
    localStorage.getItem("guestCart") || "[]"
  );

  if (!Array.isArray(guestCart) || guestCart.length === 0) {
    return;
  }

  // Add each guest item to the authenticated user's MongoDB cart.
  for (const item of guestCart) {
    await api.post("/cart/items", {
      bookId: item.bookId,
      format: item.format,
      quantity: item.quantity,
    });
  }

  // Clear guest cart only after every item is merged successfully.
  localStorage.removeItem("guestCart");
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");
        setUser(response.data.user);

        // Recover and merge any guest cart after authentication.
        await mergeGuestCart();
      } catch (error) {
        console.error("Authentication or cart merge error:", error);
        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const register = async (userData) => {
    const response = await api.post("/auth/register", userData);

    localStorage.setItem("token", response.data.token);
    setUser(response.data.user);

    await mergeGuestCart();

    return response.data;
  };

  const login = async (credentials) => {
    const response = await api.post("/auth/login", credentials);

    localStorage.setItem("token", response.data.token);
    setUser(response.data.user);

    await mergeGuestCart();

    return response.data;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        login,
        logout,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
