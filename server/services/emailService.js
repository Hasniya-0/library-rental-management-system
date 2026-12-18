import transporter from "../config/mailer.js";

export const sendRentalConfirmationEmail = async (user, order) => {
  const itemsHtml = order.items
    .map(
      (item) => `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #ddd;">
            ${item.book?.title || "Book"}
          </td>
          <td style="padding: 10px; border-bottom: 1px solid #ddd;">
            ${item.format}
          </td>
          <td style="padding: 10px; border-bottom: 1px solid #ddd;">
            ${item.quantity}
          </td>
          <td style="padding: 10px; border-bottom: 1px solid #ddd;">
            Rs. ${item.rentalFee * item.quantity}
          </td>
        </tr>
      `
    )
    .join("");

  const rentalDate = new Date(order.rentalDate).toLocaleDateString("en-LK");
  const dueDate = new Date(order.dueDate).toLocaleDateString("en-LK");

  return transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: "BookNest - Rental Confirmation",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 650px; margin: auto; padding: 25px; color: #24324a;">
        <h2 style="color: #1d4ed8;">BookNest</h2>

        <h3>Your rental is confirmed!</h3>

        <p>Hello ${user.name || "Customer"},</p>

        <p>Thank you for renting books from BookNest.
        Your rental order has been successfully created.</p>

        <p><strong>Order ID:</strong> ${order._id}</p>
        <p><strong>Rental Date:</strong> ${rentalDate}</p>
        <p><strong>Due Date:</strong> ${dueDate}</p>

        <h3>Rental Summary</h3>

        <table style="width: 100%; border-collapse: collapse; text-align: left;">
          <thead>
            <tr style="background: #eff6ff;">
              <th style="padding: 10px;">Book</th>
              <th style="padding: 10px;">Format</th>
              <th style="padding: 10px;">Quantity</th>
              <th style="padding: 10px;">Fee</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <h3>Total Fee: Rs. ${order.totalFee}</h3>

        <p>Please return your rented books by the due date.</p>

        <p>Thank you for choosing BookNest!</p>
      </div>
    `,
  });
};