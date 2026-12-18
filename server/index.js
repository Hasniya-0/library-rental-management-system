import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

mongoose
.connect(process.env.MONGO_URI)
.then(() => {
    console.log("MongoDB connected");
    app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
    });
})

    .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
});
