const Subscription = require("../models/Subscription");
const { AppError } = require("../utils/errorHandler");
const { addBillingCycle, getDaysUntil } = require("../utils/date.utils");

const VALID_STATUSES = ["active", "cancelled"];
const UPDATABLE_FIELDS = [
    "serviceName",
    "price",
    "currency",
    "billingCycle",
    "startDate",
    "nextRenewalDate",
];

/**
 * Creates a new subscription for the logged-in user.
 * Calculates nextRenewalDate automatically from startDate + billingCycle if omitted.
 */
const createSubscription = async (userId, payload) => {
    const {
        serviceName,
        price,
        currency,
        billingCycle,
        startDate,
        nextRenewalDate,
    } = payload;

    if (!startDate) {
        throw new AppError("Start date is required", 400);
    }

    const parsedStart = new Date(startDate);
    if (Number.isNaN(parsedStart.getTime())) {
        throw new AppError("Invalid startDate format", 400);
    }

    let computedNextRenewal;
    if (nextRenewalDate) {
        computedNextRenewal = new Date(nextRenewalDate);
        if (Number.isNaN(computedNextRenewal.getTime())) {
            throw new AppError("Invalid nextRenewalDate format", 400);
        }
        if (computedNextRenewal < parsedStart) {
            throw new AppError("nextRenewalDate cannot be before startDate", 400);
        }
    } else {
        if (!["monthly", "yearly"].includes(billingCycle)) {
            throw new AppError("Billing cycle must be either 'monthly' or 'yearly'", 400);
        }
        computedNextRenewal = addBillingCycle(parsedStart, billingCycle);
    }

    const subscription = await Subscription.create({
        userId,
        serviceName,
        price,
        currency,
        billingCycle,
        startDate: parsedStart,
        nextRenewalDate: computedNextRenewal,
    });

    return subscription;
};

/**
 * Lists the logged-in user's subscriptions, optionally filtered by status.
 */
const listSubscriptions = async (userId, status) => {
    const filter = { userId };

    if (status !== undefined) {
        if (!VALID_STATUSES.includes(status)) {
            throw new AppError("Status filter must be 'active' or 'cancelled'", 400);
        }
        filter.status = status;
    }

    return Subscription.find(filter).sort({ nextRenewalDate: 1 });
};

/**
 * Fetches a single subscription owned by the logged-in user.
 */
const getSubscriptionById = async (userId, id) => {
    const subscription = await Subscription.findOne({ _id: id, userId });
    if (!subscription) {
        throw new AppError("Subscription not found", 404);
    }
    return subscription;
};

/**
 * Updates allowed fields on a subscription owned by the logged-in user.
 * Resets remindersSent if nextRenewalDate or billingCycle changes.
 */
const updateSubscription = async (userId, id, payload) => {
    const subscription = await Subscription.findOne({ _id: id, userId });
    if (!subscription) {
        throw new AppError("Subscription not found", 404);
    }

    let hasUpdates = false;
    let shouldResetReminders = false;

    for (const field of UPDATABLE_FIELDS) {
        if (payload[field] !== undefined) {
            if (field === "nextRenewalDate" || field === "billingCycle") {
                shouldResetReminders = true;
            }
            subscription[field] = payload[field];
            hasUpdates = true;
        }
    }

    if (!hasUpdates) {
        throw new AppError("No valid fields provided for update", 400);
    }

    if (shouldResetReminders) {
        subscription.remindersSent = [];
    }

    await subscription.save();
    return subscription;
};

/**
 * Marks an active subscription owned by the logged-in user as cancelled.
 */
const cancelSubscription = async (userId, id) => {
    const subscription = await Subscription.findOne({ _id: id, userId });
    if (!subscription) {
        throw new AppError("Subscription not found", 404);
    }

    if (subscription.status === "cancelled") {
        throw new AppError("Subscription is already cancelled", 400);
    }

    subscription.status = "cancelled";
    await subscription.save();
    return subscription;
};

/**
 * Returns total monthly spend across the logged-in user's active subscriptions
 * (yearly plans divided by 12) and the next 5 upcoming renewals.
 */
const getSubscriptionSummary = async (userId) => {
    const activeSubscriptions = await Subscription.find({ userId, status: "active" }).sort({
        nextRenewalDate: 1,
    });

    const totalMonthlySpend = activeSubscriptions.reduce((sum, sub) => {
        const monthlyCost = sub.billingCycle === "yearly" ? sub.price / 12 : sub.price;
        return sum + monthlyCost;
    }, 0);

    return {
        totalMonthlySpend: Number(totalMonthlySpend.toFixed(2)),
        activeCount: activeSubscriptions.length,
        upcomingRenewals: activeSubscriptions.slice(0, 5),
    };
};

/**
 * Advances any active subscription whose renewal date has already passed
 * to its next future billing cycle and clears remindersSent.
 */
const advanceExpiredRenewals = async (referenceDate = new Date()) => {
    const activeSubscriptions = await Subscription.find({ status: "active" });
    let advancedCount = 0;

    for (const sub of activeSubscriptions) {
        if (getDaysUntil(sub.nextRenewalDate, referenceDate) < 0) {
            let nextDate = new Date(sub.nextRenewalDate);

            // Loop handles cases where the server was offline for more than one cycle
            while (getDaysUntil(nextDate, referenceDate) < 0) {
                nextDate = addBillingCycle(nextDate, sub.billingCycle);
            }

            sub.nextRenewalDate = nextDate;
            sub.remindersSent = [];
            await sub.save();
            advancedCount += 1;
        }
    }

    return advancedCount;
};

module.exports = {
    createSubscription,
    listSubscriptions,
    getSubscriptionById,
    updateSubscription,
    cancelSubscription,
    getSubscriptionSummary,
    advanceExpiredRenewals,
};
