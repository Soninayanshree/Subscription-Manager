const jwt = require("jsonwebtoken");
const { AppError } = require("../utils/errorHandler");

/**
 * Verifies the Bearer JWT from the Authorization header and attaches req.user = { id }.
 */
const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return next(new AppError("Authorization token missing or malformed", 401));
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
        return next(new AppError("Authorization token missing", 401));
    }

    if (!process.env.JWT_SECRET) {
        return next(new AppError("JWT_SECRET is not configured on the server", 500));
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Reject refresh tokens or any token without type "access"
        if (decoded.type !== "access") {
            return next(new AppError("Invalid or expired token", 401));
        }

        req.user = { id: decoded.userId };
        next();
    } catch (error) {
        return next(new AppError("Invalid or expired token", 401));
    }
};

module.exports = authenticate;
