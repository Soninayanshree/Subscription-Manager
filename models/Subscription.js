const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "User ID is required"],
            index: true,
        },
        serviceName: {
            type: String,
            required: [true, "Service name is required"],
            trim: true,
            maxlength: [100, "Service name cannot exceed 100 characters"],
        },
        price: {
            type: Number,
            required: [true, "Price is required"],
            min: [0, "Price cannot be negative"],
        },
        currency: {
            type: String,
            required: true,
            trim: true,
            uppercase: true,
            default: "INR",
            maxlength: [10, "Currency code cannot exceed 10 characters"],
        },
        billingCycle: {
            type: String,
            required: [true, "Billing cycle is required"],
            enum: {
                values: ["monthly", "yearly"],
                message: "Billing cycle must be either 'monthly' or 'yearly'",
            },
        },
        startDate: {
            type: Date,
            required: [true, "Start date is required"],
        },
        nextRenewalDate: {
            type: Date,
            required: [true, "Next renewal date is required"],
        },
        status: {
            type: String,
            enum: {
                values: ["active", "cancelled"],
                message: "Status must be either 'active' or 'cancelled'",
            },
            default: "active",
        },
        // Stores day offsets already notified for the current cycle, e.g. [7, 3, 1].
        // Reset to [] whenever nextRenewalDate advances to the next billing cycle.
        remindersSent: {
            type: [Number],
            default: [],
        },
    },
    {
        // Automatically adds `createdAt` and `updatedAt` fields
        timestamps: true,
    }
);

// Compound index to speed up cron job and summary queries on active renewals
subscriptionSchema.index({ status: 1, nextRenewalDate: 1 });

module.exports = mongoose.model("Subscription", subscriptionSchema);
