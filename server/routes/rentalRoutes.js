import express from "express";

import {
  checkout,
  getRentalHistory,
} from "../controllers/rentalController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Create a rental order
router.post("/checkout", protect, checkout);

// Get logged-in user's rental history
router.get("/history", protect, getRentalHistory);

export default router;