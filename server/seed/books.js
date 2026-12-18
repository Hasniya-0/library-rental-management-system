
import "dotenv/config";
import mongoose from "mongoose";
import dns from "node:dns";
import Book from "../models/Book.js";

// Use the DNS workaround configured in your backend
dns.setServers(["8.8.8.8", "1.1.1.1"]);

// Sample book catalog: 20 books
const books = [
  {
    title: "Clean Code",
    author: "Robert C. Martin",
    description: "A handbook of agile software craftsmanship.",
    category: "Academic",
    format: "Paperback",
    availableCopies: 8,
  },
  {
    title: "The Pragmatic Programmer",
    author: "Andrew Hunt and David Thomas",
    description: "A practical guide to becoming a better programmer.",
    category: "Academic",
    format: "Hardcover",
    availableCopies: 6,
  },
  {
    title: "Introduction to Algorithms",
    author: "Thomas H. Cormen",
    description: "A comprehensive introduction to computer algorithms.",
    category: "Academic",
    format: "Hardcover",
    availableCopies: 5,
  },
  {
    title: "Java: The Complete Reference",
    author: "Herbert Schildt",
    description: "A detailed guide to Java programming.",
    category: "Academic",
    format: "Paperback",
    availableCopies: 7,
  },
  {
    title: "You Don't Know JS",
    author: "Kyle Simpson",
    description: "A deep exploration of JavaScript fundamentals.",
    category: "Academic",
    format: "E-Book",
    availableCopies: 10,
  },
  {
    title: "Atomic Habits",
    author: "James Clear",
    description: "A guide to building good habits and breaking bad ones.",
    category: "Non-Fiction",
    format: "Paperback",
    availableCopies: 9,
  },
  {
    title: "The Psychology of Money",
    author: "Morgan Housel",
    description: "Lessons about wealth, greed, and financial decisions.",
    category: "Non-Fiction",
    format: "Hardcover",
    availableCopies: 4,
  },
  {
    title: "Think Like a Monk",
    author: "Jay Shetty",
    description: "Practical lessons for finding peace and purpose.",
    category: "Non-Fiction",
    format: "Paperback",
    availableCopies: 6,
  },
  {
    title: "Rich Dad Poor Dad",
    author: "Robert T. Kiyosaki",
    description: "A personal finance book about financial education.",
    category: "Non-Fiction",
    format: "Paperback",
    availableCopies: 5,
  },
  {
    title: "Deep Work",
    author: "Cal Newport",
    description: "Strategies for focused and distraction-free work.",
    category: "Non-Fiction",
    format: "E-Book",
    availableCopies: 8,
  },
  {
    title: "Harry Potter and the Philosopher's Stone",
    author: "J. K. Rowling",
    description: "A young wizard discovers a magical world.",
    category: "Fiction",
    format: "Paperback",
    availableCopies: 7,
  },
  {
    title: "The Hobbit",
    author: "J. R. R. Tolkien",
    description: "A hobbit joins an unexpected adventure.",
    category: "Fiction",
    format: "Hardcover",
    availableCopies: 5,
  },
  {
    title: "The Alchemist",
    author: "Paulo Coelho",
    description: "A shepherd travels in search of his personal legend.",
    category: "Fiction",
    format: "Paperback",
    availableCopies: 8,
  },
  {
    title: "Pride and Prejudice",
    author: "Jane Austen",
    description: "A classic novel about love, society, and relationships.",
    category: "Fiction",
    format: "E-Book",
    availableCopies: 6,
  },
  {
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    description: "A story of ambition and the American dream.",
    category: "Fiction",
    format: "Paperback",
    availableCopies: 4,
  },
  {
    title: "One Piece Volume 1",
    author: "Eiichiro Oda",
    description: "Monkey D. Luffy begins his adventure to find the One Piece.",
    category: "Comics",
    format: "Paperback",
    availableCopies: 10,
  },
  {
    title: "Naruto Volume 1",
    author: "Masashi Kishimoto",
    description: "Naruto begins his journey to become a great ninja.",
    category: "Comics",
    format: "Paperback",
    availableCopies: 7,
  },
  {
    title: "Death Note Volume 1",
    author: "Tsugumi Ohba",
    description: "A student discovers a mysterious notebook.",
    category: "Comics",
    format: "Paperback",
    availableCopies: 5,
  },
  {
    title: "Batman: Year One",
    author: "Frank Miller",
    description: "A retelling of Batman's early days in Gotham City.",
    category: "Comics",
    format: "Hardcover",
    availableCopies: 4,
  },
  {
    title: "Spider-Man: Blue",
    author: "Jeph Loeb",
    description: "A graphic novel exploring Spider-Man's personal life.",
    category: "Comics",
    format: "E-Book",
    availableCopies: 6,
  },
];

const seedBooks = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from your .env file");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected for book seeding");

    // Find books that already exist to avoid duplicate seeding
    const existingTitles = await Book.find({
      title: { $in: books.map((book) => book.title) },
    }).distinct("title");

    const newBooks = books.filter(
      (book) => !existingTitles.includes(book.title)
    );

    if (newBooks.length === 0) {
      console.log("All 20 sample books already exist.");
    } else {
      await Book.insertMany(newBooks);

      console.log(`${newBooks.length} books inserted successfully.`);
    }

    const totalBooks = await Book.countDocuments();

    console.log(`Total books currently in database: ${totalBooks}`);
  } catch (error) {
    console.error("Book seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB connection closed.");
  }
};

seedBooks();
