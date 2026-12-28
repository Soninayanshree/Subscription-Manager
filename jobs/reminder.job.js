const cron = require("node-cron");
const Subscription = require("../models/Subscription");
const { advanceExpiredRenewals } = require("../services/subscription.service");
const { sendRenewalReminderEmail } = require("../services/mailer.service");
const { getDaysUntil } = require("../utils/date.utils");

const REMINDER_DAYS = [7, 3, 1];

/**
 * Runs the daily subscription maintenance and reminder logic:
 * 1. Advances any active subscriptions whose renewal date has already passed.
 * 2. Sends reminder emails for active subscriptions renewing in 7, 3, or 1 days.
 */
const runReminderCheck = async () => {
    console.log("[Cron] Running daily subscription check...");

    const advancedCount = await advanceExpiredRenewals();
    if (advancedCount > 0) {
        console.log(`[Cron] Advanced ${advancedCount} expired subscription(s) to next cycle.`);
    }

    const activeSubscriptions = await Subscription.find({ status: "active" }).populate(
        "userId",
        "email name"
    );
    console.log(`[Cron] Found ${activeSubscriptions.length} active subscription(s).`);

    for (const sub of activeSubscriptions) {
        if (!sub.userId || !sub.userId.email) {
            console.warn(
                `[Cron] Skipping "${sub.serviceName}" (${sub._id}): associated user not found.`
            );
            continue;
        }

        const recipientEmail = sub.userId.email;
        const daysRemaining = getDaysUntil(sub.nextRenewalDate);
        console.log(
            `[Cron] Checking "${sub.serviceName}": daysRemaining=${daysRemaining}, remindersSent=${JSON.stringify(sub.remindersSent)}`
        );

        if (!REMINDER_DAYS.includes(daysRemaining)) {
            continue;
        }

        if (sub.remindersSent.includes(daysRemaining)) {
            continue;
        }

        // Wrap each email in its own try/catch so one failure never blocks the others
        try {
            await sendRenewalReminderEmail(sub, daysRemaining, recipientEmail);
            sub.remindersSent.push(daysRemaining);
            await sub.save();
            console.log(
                `[Cron] Sent ${daysRemaining}-day reminder for ${sub.serviceName} to ${recipientEmail}`
            );
        } catch (error) {
            console.error(
                `[Cron] Failed to send ${daysRemaining}-day reminder for ${sub.serviceName} (${recipientEmail}):`,
                error.message
            );
        }
    }
};

/**
 * Schedules the reminder job to run every day at 9:00 AM IST.
 */
const startReminderJob = () => {
    cron.schedule(
        "0 9 * * *",
        async () => {
            try {
                await runReminderCheck();
            } catch (error) {
                console.error("[Cron] Unexpected error during reminder job:", error.message);

            }
        },
        {
            timezone: "Asia/Kolkata",
        }
    );

    console.log("[Cron] Reminder job scheduled for 09:00 AM daily (Asia/Kolkata).");

};

module.exports = {
    startReminderJob,
    runReminderCheck,
};
