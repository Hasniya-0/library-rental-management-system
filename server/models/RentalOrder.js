
import mongoose from "mongoose";

const rentalItemSchema = new mongoose.Schema(
  {
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
    },

    format: {
      type: String,
      enum: ["Hardcover", "Paperback", "E-Book"],
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    rentalFee: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const rentalOrderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    items: {
      type: [rentalItemSchema],
      required: true,
      validate: {
        validator: (items) => items.length > 0,
        message: "A rental order must contain at least one book.",
      },
    },

    totalBooks: {
      type: Number,
      required: true,
      min: 1,
    },

    totalFee: {
      type: Number,
      required: true,
      min: 0,
    },

    rentalDate: {
      type: Date,
      required: true,
      default: Date.now,
    },

    dueDate: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["Active", "Completed", "Cancelled"],
      default: "Active",
    },
  },
  {
    timestamps: true,
  }
);

const RentalOrder = mongoose.model(
  "RentalOrder",
  rentalOrderSchema
);

export default RentalOrder;
