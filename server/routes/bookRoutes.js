
import express from "express";

import {
  createBook,
  getBooks,
  getBookById,
  updateBook,
  deleteBook,
  uploadBookCover,
  getBookCover,
  deleteBookCover,
} from "../controllers/bookController.js";

import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// =====================================
// PUBLIC ROUTES
// =====================================

// Get all books with search, filters and pagination
router.get("/", getBooks);

// Get a book cover image
router.get("/:id/cover", getBookCover);

// Get a single book by ID
router.get("/:id", getBookById);

// =====================================
// PROTECTED ROUTES
// =====================================

// Create a new book
router.post("/", protect, createBook);

// Upload or replace a book cover image
router.post(
  "/:id/cover",
  protect,
  upload.single("cover"),
  uploadBookCover
);

// Update book details
router.put("/:id", protect, updateBook);

// Delete only the book cover image
router.delete(
  "/:id/cover",
  protect,
  deleteBookCover
);

// Delete the entire book
router.delete("/:id", protect, deleteBook);

export default router;
