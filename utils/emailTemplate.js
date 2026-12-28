const { formatDate } = require("./date.utils");

/**
 * Escapes HTML special characters to prevent injection in email bodies.
 */
const escapeHtml = (value) => {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
};

/**
 * Builds a clean HTML email template for an upcoming subscription renewal.
 */
const buildRenewalReminderHtml = ({ serviceName, price, currency, nextRenewalDate, daysRemaining }) => {
    const safeService = escapeHtml(serviceName);
    const safeCurrency = escapeHtml(currency);
    const formattedAmount = `${safeCurrency} ${Number(price).toFixed(2)}`;
    const formattedDate = formatDate(nextRenewalDate);
    const dueLabel = daysRemaining === 1 ? "tomorrow" : `in ${daysRemaining} days`;

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Subscription Renewal Reminder</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f6f8; font-family:Arial, Helvetica, sans-serif; color:#1f2937;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:540px; background-color:#ffffff; border-radius:8px; border:1px solid #e5e7eb; overflow:hidden;">
          <tr>
            <td style="background-color:#2563eb; padding:20px 24px; color:#ffffff;">
              <h1 style="margin:0; font-size:20px; font-weight:600;">Subscription Renewal Reminder</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:24px;">
              <p style="margin:0 0 16px; font-size:15px; line-height:1.5;">
                Your <strong>${safeService}</strong> subscription renews <strong>${dueLabel}</strong>.
              </p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="10" style="background-color:#f9fafb; border:1px solid #e5e7eb; border-radius:6px; margin-bottom:20px;">
                <tr>
                  <td style="font-size:14px; color:#6b7280; border-bottom:1px solid #e5e7eb;">Service</td>
                  <td align="right" style="font-size:14px; font-weight:600; color:#111827; border-bottom:1px solid #e5e7eb;">${safeService}</td>
                </tr>
                <tr>
                  <td style="font-size:14px; color:#6b7280; border-bottom:1px solid #e5e7eb;">Amount</td>
                  <td align="right" style="font-size:14px; font-weight:600; color:#111827; border-bottom:1px solid #e5e7eb;">${formattedAmount}</td>
                </tr>
                <tr>
                  <td style="font-size:14px; color:#6b7280;">Renewal Date</td>
                  <td align="right" style="font-size:14px; font-weight:600; color:#111827;">${formattedDate}</td>
                </tr>
              </table>
              <p style="margin:0; font-size:13px; color:#6b7280; line-height:1.5;">
                If you no longer wish to continue this plan, cancel it before ${formattedDate} to avoid being charged.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:14px 24px; background-color:#f9fafb; border-top:1px solid #e5e7eb; font-size:12px; color:#9ca3af; text-align:center;">
              Sent by Subscription Manager
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

module.exports = {
    buildRenewalReminderHtml,
};
