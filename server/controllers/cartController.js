
import Cart from "../models/Cart.js";
import Book from "../models/Book.js";

// Get the logged-in user's cart
export const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id })
      .populate("items.book");

    if (!cart) {
      cart = await Cart.create({
        user: req.user._id,
        items: [],
      });
    }

    res.status(200).json(cart);
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve cart",
      error: error.message,
    });
  }
};

// Add a book to the cart
export const addToCart = async (req, res) => {
  try {
    const { bookId, format, quantity = 1 } = req.body;

    if (!bookId || !format) {
      return res.status(400).json({
        message: "Book ID and format are required",
      });
    }

    if (!["Hardcover", "Paperback", "E-Book"].includes(format)) {
      return res.status(400).json({
        message: "Invalid book format",
      });
    }

    const requestedQuantity = Number(quantity);

    if (
      !Number.isInteger(requestedQuantity) ||
      requestedQuantity < 1
    ) {
      return res.status(400).json({
        message: "Quantity must be a positive integer",
      });
    }

    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    if (book.format !== format) {
      return res.status(400).json({
        message: "Selected format is not available for this book",
      });
    }

    if (book.availableCopies < requestedQuantity) {
      return res.status(400).json({
        message: "Not enough copies available",
      });
    }

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = new Cart({
        user: req.user._id,
        items: [],
      });
    }

    const existingItem = cart.items.find(
      (item) =>
        item.book.toString() === bookId &&
        item.format === format
    );

    if (existingItem) {
      const newQuantity =
        existingItem.quantity + requestedQuantity;

      if (newQuantity > book.availableCopies) {
        return res.status(400).json({
          message: "Requested quantity exceeds available copies",
        });
      }

      existingItem.quantity = newQuantity;
    } else {
      cart.items.push({
        book: bookId,
        format,
        quantity: requestedQuantity,
      });
    }

    await cart.save();

    cart = await Cart.findById(cart._id)
      .populate("items.book");

    res.status(200).json({
      message: "Book added to cart successfully",
      cart,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add book to cart",
      error: error.message,
    });
  }
};

// Update cart item quantity
export const updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const { itemId } = req.params;

    const newQuantity = Number(quantity);

    if (!Number.isInteger(newQuantity) || newQuantity < 1) {
      return res.status(400).json({
        message: "Quantity must be a positive integer",
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found",
      });
    }

    const item = cart.items.id(itemId);

    if (!item) {
      return res.status(404).json({
        message: "Cart item not found",
      });
    }

    const book = await Book.findById(item.book);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    if (newQuantity > book.availableCopies) {
      return res.status(400).json({
        message: "Requested quantity exceeds available copies",
      });
    }

    item.quantity = newQuantity;

    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate("items.book");

    res.status(200).json({
      message: "Cart quantity updated successfully",
      cart: updatedCart,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update cart",
      error: error.message,
    });
  }
};

// Remove an item from the cart
export const removeCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;

    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found",
      });
    }

    const item = cart.items.id(itemId);

    if (!item) {
      return res.status(404).json({
        message: "Cart item not found",
      });
    }

    cart.items.pull({ _id: itemId });

    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate("items.book");

    res.status(200).json({
      message: "Book removed from cart successfully",
      cart: updatedCart,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to remove cart item",
      error: error.message,
    });
  }
};

// Clear the user's cart
export const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found",
      });
    }

    cart.items = [];

    await cart.save();

    res.status(200).json({
      message: "Cart cleared successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to clear cart",
      error: error.message,
    });
  }
};
