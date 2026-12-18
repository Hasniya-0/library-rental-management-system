
import mongoose from "mongoose";
import Cart from "../models/Cart.js";
import Book from "../models/Book.js";
import RentalOrder from "../models/RentalOrder.js";
import { sendRentalConfirmationEmail } from "../services/emailService.js";

export const checkout = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const rentalFee = Number(process.env.RENTAL_FEE_PER_BOOK || 500);
    const rentalDays = Number(process.env.RENTAL_DAYS || 14);

    if (
      !Number.isFinite(rentalFee) ||
      rentalFee < 0 ||
      !Number.isInteger(rentalDays) ||
      rentalDays < 1
    ) {
      return res.status(500).json({
        message: "Invalid rental configuration.",
      });
    }

    let createdOrder;

    // Perform checkout as one MongoDB transaction
    await session.withTransaction(async () => {
      const cart = await Cart.findOne({
        user: req.user._id,
      })
        .populate("items.book")
        .session(session);

      if (!cart || cart.items.length === 0) {
        const error = new Error("Your cart is empty.");
        error.statusCode = 400;
        throw error;
      }

      const orderItems = [];
      let totalBooks = 0;
      let totalFee = 0;

      for (const item of cart.items) {
        const book = item.book;

        if (!book) {
          const error = new Error(
            "A book in your cart no longer exists."
          );
          error.statusCode = 404;
          throw error;
        }

        if (item.format !== book.format) {
          const error = new Error(
            `The selected format for "${book.title}" is unavailable.`
          );
          error.statusCode = 400;
          throw error;
        }

        if (
          !Number.isInteger(item.quantity) ||
          item.quantity < 1
        ) {
          const error = new Error("Invalid book quantity.");
          error.statusCode = 400;
          throw error;
        }

        // Check stock and reduce available copies
        const stockUpdate = await Book.updateOne(
          {
            _id: book._id,
            availableCopies: { $gte: item.quantity },
          },
          {
            $inc: {
              availableCopies: -item.quantity,
            },
          },
          { session }
        );

        if (stockUpdate.modifiedCount !== 1) {
          const error = new Error(
            `Not enough copies available for "${book.title}".`
          );
          error.statusCode = 400;
          throw error;
        }

        orderItems.push({
          book: book._id,
          format: item.format,
          quantity: item.quantity,
          rentalFee,
        });

        totalBooks += item.quantity;
        totalFee += item.quantity * rentalFee;
      }

      // Calculate rental dates
      const rentalDate = new Date();

      const dueDate = new Date(
        rentalDate.getTime() +
          rentalDays * 24 * 60 * 60 * 1000
      );

      // Create rental order
      const order = new RentalOrder({
        user: req.user._id,
        items: orderItems,
        totalBooks,
        totalFee,
        rentalDate,
        dueDate,
      });

      await order.save({ session });

      // Clear cart after successful order creation
      cart.items = [];
      await cart.save({ session });

      createdOrder = order;
    });

    // Send confirmation email after transaction commits
    let emailSent = false;

    try {
      await createdOrder.populate("items.book");

      await sendRentalConfirmationEmail(
        req.user,
        createdOrder
      );

      emailSent = true;

      console.log(
        "Rental confirmation email sent successfully."
      );
    } catch (emailError) {
      console.error(
        "Rental confirmation email failed:",
        emailError.message
      );
    }

    return res.status(201).json({
      message:
        "Checkout successful. Your rental order has been created.",
      order: createdOrder,
      emailSent,
    });
  } catch (error) {
    console.error("Checkout error:", error);

    return res.status(error.statusCode || 500).json({
      message:
        error.statusCode
          ? error.message
          : "Checkout failed. Please try again.",
    });
  } finally {
    await session.endSession();
  }
};

// Get rental history for the logged-in user
export const getRentalHistory = async (req, res) => {
  try {
    const orders = await RentalOrder.find({
      user: req.user._id,
    })
      .populate("items.book", "title author coverImageId")
      .sort({ rentalDate: -1 });

    return res.status(200).json({
      totalOrders: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Rental history error:", error);

    return res.status(500).json({
      message: "Unable to retrieve rental history.",
    });
  }
};