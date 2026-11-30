
const cron = require("node-cron");

console.log("Server started...");

// Execute task every minute
// cron.schedule("* * * * *", () => {
//   console.log("Cron job executed!");
//   console.log("Current Time:", new Date().toLocaleString());
// });

cron.schedule("*/2 * * * *", () => {
  console.log("Running after every 2 minutes");
});
