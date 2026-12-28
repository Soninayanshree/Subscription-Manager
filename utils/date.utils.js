const MS_PER_DAY = 1000 * 60 * 60 * 24;
const DEFAULT_TIMEZONE = "Asia/Kolkata";

/**
 * Advances a date by one billing cycle ("monthly" or "yearly").
 * Clamps to the last day of the target month to avoid overflow
 * (e.g., Jan 31 + 1 month -> Feb 28/29 instead of Mar 3).
 */
const addBillingCycle = (date, billingCycle) => {
    const next = new Date(date);
    const originalDay = next.getUTCDate();

    if (billingCycle === "monthly") {
        next.setUTCMonth(next.getUTCMonth() + 1);
    } else if (billingCycle === "yearly") {
        next.setUTCFullYear(next.getUTCFullYear() + 1);
    } else {
        throw new Error(`Unsupported billing cycle: ${billingCycle}`);
    }

    // If the day overflowed into the next month, step back to the last day of the target month
    if (next.getUTCDate() !== originalDay) {
        next.setUTCDate(0);
    }

    return next;
};

/**
 * Converts a Date to UTC midnight of its calendar date in the given timezone.
 * Using "en-CA" produces YYYY-MM-DD, which lets us compare calendar days cleanly.
 */
const toCalendarDayUTC = (date, timeZone = DEFAULT_TIMEZONE) => {
    const dateStr = new Intl.DateTimeFormat("en-CA", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date(date));

    return new Date(`${dateStr}T00:00:00.000Z`);
};

/**
 * Returns the whole number of calendar days from referenceDate to targetDate
 * in the specified timezone. Negative values mean targetDate is in the past.
 */
const getDaysUntil = (targetDate, referenceDate = new Date(), timeZone = DEFAULT_TIMEZONE) => {
    const targetDay = toCalendarDayUTC(targetDate, timeZone);
    const refDay = toCalendarDayUTC(referenceDate, timeZone);
    return Math.round((targetDay - refDay) / MS_PER_DAY);
};

/**
 * Formats a Date into a readable string like "28 Dec 2026".
 */
const formatDate = (date, timeZone = DEFAULT_TIMEZONE) => {
    return new Intl.DateTimeFormat("en-IN", {
        timeZone,
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(new Date(date));
};

module.exports = {
    addBillingCycle,
    toCalendarDayUTC,
    getDaysUntil,
    formatDate,
};
