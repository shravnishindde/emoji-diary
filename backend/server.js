const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./models/auth");
const authMiddleware = require("./models/authMiddleware");

const app = express();

app.use(cors());
app.use(express.json());

// Logging Middleware
app.use((req, res, next) => {
  console.log(`${req.method} request to ${req.url}`);
  next();
});

// ================= DIARY SCHEMA =================

const diarySchema = new mongoose.Schema({
  date: String,
  emoji: String,
  mood: String,
  userId: String
});

const Diary = mongoose.model("Diary", diarySchema);

// ================= AUTH ROUTES =================
app.use("/api/auth", authRoutes);

// ================= DIARY ROUTES =================

// Protected POST
app.post("/diary", authMiddleware, async (req, res) => {
  const newEntry = new Diary({
    ...req.body,
    userId: req.user.id
  });

  await newEntry.save();
  res.status(201).json(newEntry);
});

// Protected GET
app.get("/diary", authMiddleware, async (req, res) => {
  const entries = await Diary.find({ userId: req.user.id })
    .sort({ _id: -1 });

  res.json(entries);
});

app.get("/", (req, res) => {
  res.send("Backend is running ");
});

app.delete("/diary/:id", authMiddleware, async (req, res) => {
  try {
    // Match both _id and userId in one query — avoids ObjectId vs string mismatch
    const deleted = await Diary.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id.toString()
    });

    if (!deleted) {
      return res.status(404).json({ message: "Entry not found or not authorised" });
    }

    res.json({ message: "Entry deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete entry" });
  }
});

// Error Middleware
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({ message: "Internal Server Error" });
});

// Connect DB
mongoose.connect(process.env.MONGO_URL)
  .then(() => {
    console.log("MongoDB Connected");
    app.listen(5000, () =>
      console.log("Server running on port 5000")
    );
  });
