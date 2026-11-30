const cron = require("node-cron");
// const sendEmail = require("./mailer");

const students = [
    { name: "Nayan", attendanceMarked: true, email: "nayan@gmail.com" },
    { name: "Shree", attendanceMarked: false, email: "shree@gmail.com" },
    { name: "Sourabh", attendanceMarked: false, email: "sourabh@gmail.com" }
];

cron.schedule(" * * * * * ", () => {

    console.log("\nChecking student attendance...");

    students.forEach((student) => {
        if(student.attendanceMarked === true){
            console.log(student.name + " - Attendance Completed");
        }else{
           console.log(student.email + " - Attendance Pending"); 
        }
    })

    console.log("Current Time:", new Date().toLocaleString());
});

// const students = [
//     {
//         name: "Nayan",
//         attendanceMarked: false,
//         email: "nanoshreesoni@gmail.com",
//         reminderSent: false
//     },
//     {
//         name: "Shree",
//         attendanceMarked: true,
//         email: "shree@gmail.com",
//         reminderSent: false
//     },
//     {
//         name: "Sourabh",
//         attendanceMarked: true,
//         email: "sourabh@gmail.com",
//         reminderSent: false
//     }
// ];

// cron.schedule("* * * * *", async () => {

//     console.log("\nChecking student attendance...");

//     for (const student of students) {

//         if (!student.attendanceMarked && !student.reminderSent) {

//             try {
//                 await sendEmail(student.email, student.name);

//                 student.reminderSent = true;

//                 console.log("Reminder sent to:", student.name);

//             } catch (error) {
//                 console.log("Failed for:", student.name);
//             }

//         } else if (student.attendanceMarked) {

//             console.log(student.name + " - Attendance Completed");

//         }

//     }

//     console.log("Current Time:", new Date().toLocaleString());

// }, {
//     timezone: "Asia/Kolkata"
// });
