# Subscription Manager API

A Node.js and MongoDB REST API to manage recurring subscriptions, track monthly expenses, and send automated renewal reminder emails.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-black?style=flat-square&logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-green?style=flat-square&logo=mongodb)
![JWT](https://img.shields.io/badge/Auth-JWT-blue?style=flat-square)
![License](https://img.shields.io/badge/License-ISC-blue?style=flat-square)

## Overview

Subscription Manager helps users organize recurring subscriptions, monitor monthly spending, and receive automated reminders before renewal dates.

## Screenshots

| Register | Login | Create subscription |
| :---: | :---: | :---: |
| <img src="docs/screenshots/register-user.png" width="260" alt="Register user"> | <img src="docs/screenshots/register-login.png" width="260" alt="Login user"> | <img src="docs/screenshots/create-subscription.png" width="260" alt="Create subscription"> |

| Summary | Reminder email |
| :---: | :---: |
| <img src="docs/screenshots/summary.png" width="260" alt="Subscription summary"> | <img src="docs/screenshots/reminder-email.png" width="260" alt="Reminder email"> |

<details>
<summary>Duplicate reminder prevention (logs)</summary>

<img src="docs/screenshots/duplicate-skip.png" width="600" alt="Duplicate reminder prevention logs">

The first run sends the reminder; later runs skip it because remindersSent already contains 1.

</details>

## Features

- **Authentication:** User registration and login with bcrypt password hashing.
- **JWT Authentication:** 15-minute access tokens and 7-day refresh tokens.
- **Refresh Token Security:** SHA-256 hashed refresh tokens stored in MongoDB with TTL-based cleanup and logout revocation.
- **Subscription CRUD:** Create, view, update, and cancel subscriptions.
- **User Data Protection:** Users can access only their own subscriptions.
- **Expense Summary:** Calculates normalized monthly spending and upcoming renewals.
- **Automated Reminders:** Sends renewal emails 7, 3, and 1 day before renewal.
- **Cron Scheduling:** Daily background job scheduled for 09:00 AM IST.
- **Date Handling:** Handles billing cycles and month-end renewal dates accurately.

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| MongoDB | Database |
| Mongoose | ODM and schema management |
| JWT | Authentication |
| bcryptjs | Password hashing |
| node-cron | Scheduled reminder jobs |
| Nodemailer | Email delivery |
| dotenv | Environment configuration |

## Project Structure

```text
Subscription-Manager/
├── config/
│   └── db.js
├── controllers/
│   ├── auth.controller.js
│   └── subscription.controller.js
├── jobs/
│   └── reminder.job.js
├── middleware/
│   └── auth.middleware.js
├── models/
│   ├── User.js
│   ├── RefreshToken.js
│   └── Subscription.js
├── routes/
│   ├── auth.routes.js
│   └── subscription.routes.js
├── services/
│   ├── auth.service.js
│   ├── subscription.service.js
│   └── mailer.service.js
├── utils/
│   ├── date.utils.js
│   ├── emailTemplate.js
│   └── errorHandler.js
├── .env.example
├── package.json
├── server.js
├── docs/
│   └── screenshots/
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB or MongoDB Atlas
- Gmail account with Google App Password

### Installation

```bash
git clone https://github.com/Soninayanshree/Subscription-Manager
cd Subscription-Manager
npm install
```

### Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_access_token_secret
JWT_REFRESH_SECRET=your_refresh_token_secret
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_google_app_password
```

Use separate, strong secrets for access and refresh tokens.

### Run the Application

```bash
# Development
npm run dev

# Production
npm start
```

## API Documentation

Base URL: `http://localhost:5000`

### Authentication

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/health` | Check server status | Public |
| POST | `/api/auth/register` | Register user | Public |
| POST | `/api/auth/login` | Login user | Public |
| POST | `/api/auth/refresh` | Generate new access token | Public |
| POST | `/api/auth/logout` | Revoke refresh token | Public |

### Subscriptions

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/subscriptions` | Create subscription | Required |
| GET | `/api/subscriptions` | Get all subscriptions | Required |
| GET | `/api/subscriptions/summary` | Get spending summary | Required |
| GET | `/api/subscriptions/:id` | Get subscription details | Required |
| PATCH | `/api/subscriptions/:id` | Update subscription | Required |
| PATCH | `/api/subscriptions/:id/cancel` | Cancel subscription | Required |

### Authentication Header

Protected endpoints require an access token:

```http
Authorization: Bearer <accessToken>
```

### Example: Login

**Request**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response**

```json
{
  "success": true,
  "data": {
    "accessToken": "<access-token>",
    "refreshToken": "<refresh-token>",
    "user": {
      "id": "<user-id>",
      "name": "User",
      "email": "user@example.com"
    }
  }
}
```

### Example: Create Subscription

**Request**

```json
{
  "serviceName": "Netflix",
  "price": 649,
  "currency": "INR",
  "billingCycle": "monthly",
  "startDate": "2026-12-01"
}
```

Include the Bearer access token in the request header.

## Automated Reminder System

A daily cron job runs at **09:00 AM IST** and:

1. Checks upcoming subscription renewals.
2. Advances expired renewal dates according to the billing cycle.
3. Sends reminder emails 7, 3, and 1 day before renewal.
4. Tracks successfully sent reminders to prevent duplicates.

Note: the job runs inside the server process, so the server must be running at 09:00 AM IST for reminders to be sent.

## HTTP Status Codes

| Code | Description |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request or validation error |
| 401 | Authentication failed |
| 404 | Resource not found |
| 500 | Internal server error |

## Testing

API endpoints can be tested using **Postman**.

Test registration, login, access-token expiration, refresh-token flow, logout, protected subscription routes, and renewal reminders.

## Future Improvements
- Refresh token rotation with reuse detection
- Rate limiting on login
- Automated tests for date logic
- Deployment (SMTP is blocked on some free hosts, so an email API or scheduled workflow would be needed)

## License

This project is licensed under the [ISC License](./package.json).
