const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const RefreshToken = require("../models/RefreshToken");
const { AppError } = require("../utils/errorHandler");

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const MIN_PASSWORD_LENGTH = 8;

const hashToken = (token) => {
    return crypto.createHash("sha256").update(String(token)).digest("hex");
};

const signAccessToken = (user) => {
    return jwt.sign(
        { userId: user._id, email: user.email, type: "access" },
        process.env.JWT_SECRET,
        { expiresIn: "15min" }
    );
};

const signRefreshToken = (user) => {
    return jwt.sign(
        { userId: user._id, type: "refresh", jti: crypto.randomUUID() },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: "7d" }
    );
};

/**
 * Registers a new user with a bcrypt-hashed password.
 */
const registerUser = async ({ name, email, password }) => {
    if (!name || !String(name).trim()) {
        throw new AppError("Name is required", 400);
    }

    if (!email || !EMAIL_REGEX.test(String(email).trim())) {
        throw new AppError("Please provide a valid email address", 400);
    }

    if (!password || String(password).length < MIN_PASSWORD_LENGTH) {
        throw new AppError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`, 400);
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
        throw new AppError("Email is already registered", 400);
    }

    const passwordHash = await bcrypt.hash(String(password), 10);

    const user = await User.create({
        name: String(name).trim(),
        email: normalizedEmail,
        passwordHash,
    });

    return {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
    };
};

/**
 * Verifies email + password and returns a 15m access token + 7d refresh token.
 * Uses the same generic error for wrong email and wrong password.
 */
const loginUser = async ({ email, password }) => {
    if (!email || !password) {
        throw new AppError("Email and password are required", 400);
    }

    if (!EMAIL_REGEX.test(String(email).trim())) {
        throw new AppError("Please provide a valid email address", 400);
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select("+passwordHash");

    if (!user) {
        throw new AppError("Invalid email or password", 401);
    }

    const isPasswordValid = await bcrypt.compare(String(password), user.passwordHash);
    if (!isPasswordValid) {
        throw new AppError("Invalid email or password", 401);
    }

    if (!process.env.JWT_SECRET || !process.env.JWT_REFRESH_SECRET) {
        throw new AppError("JWT secrets are not configured on the server", 500);
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    const decodedRefresh = jwt.decode(refreshToken);

    await RefreshToken.create({
        userId: user._id,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(decodedRefresh.exp * 1000),
    });

    return {
        accessToken,
        refreshToken,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
        },
    };
};

/**
 * Verifies a refresh token, confirms its hash exists and is unexpired in DB,
 * and issues a fresh 15m access token.
 */
const refreshAccessToken = async (refreshToken) => {
    if (!refreshToken) {
        throw new AppError("Refresh token is required", 401);
    }

    if (!process.env.JWT_SECRET || !process.env.JWT_REFRESH_SECRET) {
        throw new AppError("JWT secrets are not configured on the server", 500);
    }

    let decoded;
    try {
        decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (error) {
        throw new AppError("Invalid or expired refresh token", 401);
    }

    if (decoded.type !== "refresh") {
        throw new AppError("Invalid refresh token", 401);
    }

    const tokenHash = hashToken(refreshToken);
    const storedToken = await RefreshToken.findOne({ tokenHash });

    if (!storedToken || storedToken.expiresAt <= new Date()) {
        throw new AppError("Invalid or expired refresh token", 401);
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
        throw new AppError("Invalid refresh token", 401);
    }

    return {
        accessToken: signAccessToken(user),
    };
};

/**
 * Revokes a refresh token by deleting its hash from the database.
 */
const logoutUser = async (refreshToken) => {
    if (!refreshToken) {
        throw new AppError("Refresh token is required", 400);
    }

    await RefreshToken.deleteOne({ tokenHash: hashToken(refreshToken) });
};

module.exports = {
    registerUser,
    loginUser,
    refreshAccessToken,
    logoutUser,
};
