
import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Book title is required"],
      trim: true,
    },

    author: {
      type: String,
      required: [true, "Author name is required"],
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Book description is required"],
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: ["Fiction", "Non-Fiction", "Academic", "Comics"],
    },

    format: {
      type: String,
      required: true,
      enum: ["Hardcover", "Paperback", "E-Book"],
    },

    availableCopies: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    // MongoDB GridFS image reference
    coverImageId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    coverImageName: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Book = mongoose.model("Book", bookSchema);

export default Book;
