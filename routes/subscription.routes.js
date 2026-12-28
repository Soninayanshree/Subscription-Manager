const express = require("express");
const controller = require("../controllers/subscription.controller");
const authenticate = require("../middleware/auth.middleware");

const router = express.Router();

// Protect all subscription routes with JWT authentication
router.use(authenticate);

// Register /summary before /:id so Express does not treat "summary" as an ID
router.get("/summary", controller.getSubscriptionSummary);

router.post("/", controller.createSubscription);
router.get("/", controller.listSubscriptions);
router.get("/:id", controller.getSubscriptionById);
router.patch("/:id", controller.updateSubscription);
router.patch("/:id/cancel", controller.cancelSubscription);

module.exports = router;
