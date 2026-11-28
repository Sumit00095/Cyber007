require("dotenv").config();

const express = require("express");
const cors = require("cors");
const aiRoutes = require("./routes/aiRoutes");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const threatRoutes = require("./routes/threatRoutes");
const authMiddleware = require("./middleware/authMiddleware");
const alertRoutes = require("./routes/alertRoutes");
const app = express();

// Middleware
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://cyber007-ashen.vercel.app",
    ],
  })
);
app.use(express.json());
app.use("/api/ai", aiRoutes);
// Home route
app.get("/", (req, res) => {
  res.send("CyberShield Backend is running!");
});

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/alerts", alertRoutes);
// Protected test route
app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({
    message: "Access granted to CyberShield",
    user: req.user,
  });
});

// Protected threat routes
app.use("/api/threats", authMiddleware, threatRoutes);

// Server startup
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`CyberShield Backend running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
  }
};

startServer();