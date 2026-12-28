/**
 * Custom error class for operational HTTP errors (400, 404, etc.).
 */
class AppError extends Error {
    constructor(message, statusCode = 500) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;
    }
}

/**
 * Centralized Express error-handling middleware.
 * Must be registered after all routes in server.js.
 */
const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";

    // Handle invalid MongoDB ObjectId (e.g., GET /api/subscriptions/invalid-id)
    if (err.name === "CastError") {
        statusCode = 400;
        message = `Invalid ${err.path}: ${err.value}`;
    }

    // Handle Mongoose schema validation errors
    if (err.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(err.errors)
            .map((e) => e.message)
            .join(", ");
    }

    // Handle Mongoose duplicate key error (e.g., duplicate email on register)
    if (err.code === 11000) {
        statusCode = 400;
        const field = Object.keys(err.keyValue || {})[0] || "field";
        message = `${field} already exists`;
    }

    if (statusCode === 500) {
        console.error("Unhandled error:", err);
    }

    res.status(statusCode).json({
        success: false,
        message,
    });
};

module.exports = {
    AppError,
    errorHandler,
};
