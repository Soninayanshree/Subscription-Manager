const nodemailer = require("nodemailer");
require("dotenv").config();
const { buildRenewalReminderHtml } = require("../utils/emailTemplate");
const { formatDate } = require("../utils/date.utils");

// Reuse the existing Gmail + env-variable Nodemailer setup
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

/**
 * Verifies SMTP credentials on startup so configuration errors show up immediately.
 */
const verifyMailer = async () => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.warn("[Mailer] EMAIL_USER or EMAIL_PASS is missing in .env — reminder emails will fail.");
        return;
    }

    try {
        await transporter.verify();
        console.log("[Mailer] Gmail SMTP connection verified.");
    } catch (error) {
        console.error("[Mailer] Gmail SMTP verification failed:", error.message);
    }
};

/**
 * Sends a renewal reminder email for a single subscription.
 * Throws on failure so the caller (cron job) can log and continue safely.
 */
const sendRenewalReminderEmail = async (subscription, daysRemaining, recipientEmail) => {
    const dayText = daysRemaining === 1 ? "1 day" : `${daysRemaining} days`;
    const subject = `Reminder: ${subscription.serviceName} renews in ${dayText}`;
    const html = buildRenewalReminderHtml({
        serviceName: subscription.serviceName,
        price: subscription.price,
        currency: subscription.currency,
        nextRenewalDate: subscription.nextRenewalDate,
        daysRemaining,
    });

    const text = `Hi, your ${subscription.serviceName} subscription (${subscription.currency} ${Number(subscription.price).toFixed(2)}) renews on ${formatDate(subscription.nextRenewalDate)} (in ${dayText}).`;

    const info = await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: recipientEmail,
        subject,
        text,
        html,
    });

    return info;
};

module.exports = {
    sendRenewalReminderEmail,
    verifyMailer,
};
