require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");
const subscriptionRoutes = require("./routes/subscription.routes");
const authRoutes = require("./routes/auth.routes");
const { startReminderJob } = require("./jobs/reminder.job");
const { verifyMailer } = require("./services/mailer.service");
const { AppError, errorHandler } = require("./utils/errorHandler");

const app = express();
const PORT = process.env.PORT || 5000;

// Parse incoming JSON request bodies
app.use(express.json());

// Basic health check endpoint
app.get("/health", (req, res) => {
    res.status(200).json({ success: true, message: "Subscription Manager API is running" });
});

// Auth & Subscription REST API routes
app.use("/api/auth", authRoutes);
app.use("/api/subscriptions", subscriptionRoutes);

// Catch-all 404 for undefined routes
app.use((req, res, next) => {
    next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
});

// Centralized error-handling middleware (must be registered last)
app.use(errorHandler);

const startServer = async () => {
    await connectDB();
    await verifyMailer();
    startReminderJob();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
