# Cron Job Attendance Checker

A beginner-level Node.js project built to understand how Cron Jobs work and how to execute tasks automatically at scheduled intervals.

## About the Project

This project uses `node-cron` to automatically check student attendance every minute.

- If a student's attendance is marked, it displays **Attendance Completed**.
- If attendance is not marked, it displays **Attendance Pending**.
- It displays the current date and time whenever the Cron Job executes.

## Technologies Used

- Node.js
- JavaScript
- node-cron

## Concepts Learned

### 1. Cron Jobs

A Cron Job is used to execute a task automatically at a scheduled time.

```js
cron.schedule("* * * * *", () => {
  console.log("Checking student attendance...");
});
```

This expression runs the task every minute.

### 2. Cron Expressions

A Cron expression contains five fields:

```text
* * * * *
| | | | |
| | | | └── Day of week
| | | └──── Month
| | └────── Day of month
| └──────── Hour
└────────── Minute
```

| Expression | Meaning |
|---|---|
| `* * * * *` | Every minute |
| `*/5 * * * *` | Every 5 minutes |
| `0 * * * *` | Every hour |
| `0 9 * * *` | Every day at 9 AM |

### 3. JavaScript forEach()

Used `forEach()` to iterate through the students array.

```js
students.forEach((student) => {
  console.log(student.name);
});
```

### 4. Conditional Statements

Used `if-else` to check whether student attendance is marked.

```js
if (student.attendanceMarked === true) {
  console.log("Attendance Completed");
} else {
  console.log("Attendance Pending");
}
```

### 5. JavaScript Objects and Arrays

Learned how to store student information using objects inside an array and access object properties.

## Installation

Clone the repository:

```bash
git clone <your-repository-url>
```

Navigate to the project folder:

```bash
cd cron-job-practice
```

Install dependencies:

```bash
npm install
```

Run the project:

```bash
node attendance.js
```

## Learning Outcomes

- Understanding Cron Jobs in Node.js.
- Learning Cron expression syntax.
- Scheduling tasks automatically.
- Using JavaScript arrays and objects.
- Iterating through arrays using `forEach()`.
- Applying `if-else` conditions.
- Displaying the current date and time.

## Future Improvements

- Integrate Nodemailer to send email reminders.
- Store student attendance in MongoDB.
- Prevent duplicate reminder notifications.
- Build an attendance management API using Express.js.

---

**Project Type:** Backend Learning Project  
**Purpose:** Learning scheduled task automation using Node.js and node-cron.
