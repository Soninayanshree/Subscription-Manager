
const nodemailer = require("nodemailer");
require("dotenv").config();

const transporter = nodemailer.createTransport({
    service: "gmail",

    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendEmail = async (to, name) => {

    try {
        const info = await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: to,
            subject: "Attendance Reminder",
            text: `Hello ${name}, your attendance is pending. Please mark your attendance.`
        });

        console.log("Email sent:", info.messageId);

    } catch (error) {
        console.log("Email sending failed:", error.message);
        throw error;
    }
};

module.exports = sendEmail;
