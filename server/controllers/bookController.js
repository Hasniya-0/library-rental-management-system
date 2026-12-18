
import Book from "../models/Book.js";
import { Readable } from "node:stream";
import mongoose from "mongoose";
import { getGridFSBucket } from "../config/gridfs.js";

// 1. Add a new book
export const createBook = async (req, res) => {
  try {
    const {
      title,
      author,
      description,
      category,
      format,
      availableCopies,
    } = req.body;

    const book = await Book.create({
      title,
      author,
      description,
      category,
      format,
      availableCopies,
    });

    res.status(201).json({
      message: "Book created successfully",
      book,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
};

// 2. Get all books with search, filters and pagination
export const getBooks = async (req, res) => {
  try {
    const {
      search,
      category,
      format,
      available,
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { author: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (category) {
      filter.category = category;
    }

    if (format) {
      filter.format = format;
    }

    if (available === "true") {
      filter.availableCopies = { $gt: 0 };
    } else if (available === "false") {
      filter.availableCopies = 0;
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(
      50,
      Math.max(1, Number(limit) || 10)
    );

    const totalBooks = await Book.countDocuments(filter);

    const books = await Book.find(filter)
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * pageLimit)
      .limit(pageLimit);

    res.status(200).json({
      totalBooks,
      currentPage,
      totalPages: Math.ceil(totalBooks / pageLimit),
      books,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// 3. Get a single book by ID
export const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    res.status(200).json({ book });
  } catch (error) {
    res.status(400).json({
      message: "Invalid book ID",
    });
  }
};

// 4. Update a book
export const updateBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    res.status(200).json({
      message: "Book updated successfully",
      book,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
};

// 5. Delete a book
export const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    // Delete associated cover image from GridFS
    if (book.coverImageId) {
      try {
        await getGridFSBucket().delete(
          new mongoose.Types.ObjectId(book.coverImageId)
        );
      } catch (error) {
        console.error(
          "Cover image deletion failed:",
          error.message
        );
      }
    }

    await book.deleteOne();

    res.status(200).json({
      message: "Book deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
};

// 6. Upload or replace a book cover image using GridFS
export const uploadBookCover = async (req, res) => {
  let uploadedFileId = null;

  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select an image to upload",
      });
    }

    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    const bucket = getGridFSBucket();
    const oldCoverId = book.coverImageId;

    const fileId = new mongoose.Types.ObjectId();
    uploadedFileId = fileId;

    const uploadStream = bucket.openUploadStream(
      req.file.originalname,
      {
        id: fileId,
        metadata: {
          contentType: req.file.mimetype,
        },
      }
    );

    await new Promise((resolve, reject) => {
      uploadStream.on("finish", resolve);
      uploadStream.on("error", reject);

      Readable.from(req.file.buffer).pipe(uploadStream);
    });

    book.coverImageId = fileId;
    book.coverImageName = req.file.originalname;

    await book.save();

    // Delete old cover after new cover is saved
    if (oldCoverId) {
      try {
        await bucket.delete(
          new mongoose.Types.ObjectId(oldCoverId)
        );
      } catch (error) {
        console.error(
          "Old cover deletion failed:",
          error.message
        );
      }
    }

    res.status(200).json({
      message: "Book cover uploaded successfully",
      book,
    });
  } catch (error) {
    // Remove uploaded image if saving the book fails
    if (uploadedFileId) {
      try {
        await getGridFSBucket().delete(uploadedFileId);
      } catch (deleteError) {
        console.error(
          "Uploaded file cleanup failed:",
          deleteError.message
        );
      }
    }

    res.status(500).json({
      message: error.message,
    });
  }
};

// 7. Get a book cover image from GridFS
export const getBookCover = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book || !book.coverImageId) {
      return res.status(404).json({
        message: "Book cover not found",
      });
    }

    const bucket = getGridFSBucket();

    const files = await bucket.find({
      _id: book.coverImageId,
    }).toArray();

    if (!files.length) {
      return res.status(404).json({
        message: "Image file not found",
      });
    }

    const file = files[0];

    // Determine image content type
    const extension = file.filename
      .split(".")
      .pop()
      .toLowerCase();

    const mimeTypes = {
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      webp: "image/webp",
    };

    const contentType =
      file.metadata?.contentType ||
      mimeTypes[extension] ||
      "application/octet-stream";

    res.set("Content-Type", contentType);
    res.set("Content-Disposition", "inline");

    const downloadStream = bucket.openDownloadStream(
      book.coverImageId
    );

    downloadStream.on("error", (error) => {
      console.error(
        "Image download failed:",
        error.message
      );

      if (!res.headersSent) {
        res.status(500).json({
          message: "Unable to load book cover",
        });
      } else {
        res.destroy(error);
      }
    });

    downloadStream.pipe(res);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// 8. Delete a book cover image from GridFS
export const deleteBookCover = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    if (!book.coverImageId) {
      return res.status(404).json({
        message: "This book does not have a cover image",
      });
    }

    const bucket = getGridFSBucket();

    await bucket.delete(
      new mongoose.Types.ObjectId(book.coverImageId)
    );

    book.coverImageId = null;
    book.coverImageName = null;

    await book.save();

    res.status(200).json({
      message: "Book cover deleted successfully",
    });
  } catch (error) {
    console.error("Delete book cover error:", error);

    res.status(500).json({
      message: "Failed to delete book cover",
      error: error.message,
    });
  }
};
