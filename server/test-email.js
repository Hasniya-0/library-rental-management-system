
import "dotenv/config";
import transporter from "./config/mailer.js";

const testEmail = async () => {
  try {
    await transporter.verify();

    console.log("SMTP connection successful!");
    console.log("Ethereal email configuration is working.");
  } catch (error) {
    console.error("SMTP connection failed:", error.message);
  }
};

testEmail();
