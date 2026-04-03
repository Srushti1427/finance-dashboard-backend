const express = require("express");
const sequelize = require("./src/config/db");
const { errorHandler, ApiError } = require("./src/utils/errors");
require("dotenv").config();

const app = express();

// Middleware
app.use(express.json());

// Routes
const authRoutes = require("./src/routes/authRoutes");
const recordRoutes = require("./src/routes/recordRoutes");
const userRoutes = require("./src/routes/userRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/records", recordRoutes);
app.use("/api/users", userRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      statusCode: 404,
      message: "Route not found",
      timestamp: new Date().toISOString()
    }
  });
});

// Global error handler (must be last)
app.use(errorHandler);

// Database sync and server start
const port = process.env.PORT || 5000;

sequelize.sync({ alter: false })
  .then(() => {
    console.log("✓ Database synced successfully");
    app.listen(port, () => {
      console.log(`✓ Server running on http://localhost:${port}`);
      console.log(`✓ Health check: http://localhost:${port}/api/health`);
    });
  })
  .catch(err => {
    console.error("✗ Database sync failed:", err.message);
    process.exit(1);
  });

module.exports = app;