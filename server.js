// server.js (ES Module example)
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

// SECURITY: set CORS origin to your frontend URL in production
const allowedOrigins = [
  process.env.FRONTEND_URL || "http://localhost:5173"
];
app.use(cors({
  origin: (origin, callback) => {
    // allow requests with no origin (mobile apps, Postman)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error("CORS policy: origin not allowed"));
  },
}));

// connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connect error:", err));

// Example model & routes
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  role: { type: String, default: "buyer" }
});
const User = mongoose.model("User", userSchema);

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.post("/api/register", async (req, res) => {
  try {
    const u = new User(req.body);
    await u.save();
    res.json({ status: "success", data: u });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Backend listening on port ${PORT}`));
