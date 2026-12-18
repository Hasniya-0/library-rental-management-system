
import express from "express";

import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "../controllers/cartController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All cart routes require authentication
router.use(protect);

// Get user's cart
router.get("/", getCart);

// Add a book to cart
router.post("/items", addToCart);

// Update cart item quantity
router.put("/items/:itemId", updateCartItem);

// Remove a cart item
router.delete("/items/:itemId", removeCartItem);

// Clear cart
router.delete("/", clearCart);

export default router;
