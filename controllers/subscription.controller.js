const subscriptionService = require("../services/subscription.service");

const createSubscription = async (req, res, next) => {
    try {
        const subscription = await subscriptionService.createSubscription(req.user.id, req.body);
        res.status(201).json({
            success: true,
            data: subscription,
        });
    } catch (error) {
        next(error);
    }
};

const listSubscriptions = async (req, res, next) => {
    try {
        const { status } = req.query;
        const subscriptions = await subscriptionService.listSubscriptions(req.user.id, status);
        res.status(200).json({
            success: true,
            count: subscriptions.length,
            data: subscriptions,
        });
    } catch (error) {
        next(error);
    }
};

const getSubscriptionById = async (req, res, next) => {
    try {
        const subscription = await subscriptionService.getSubscriptionById(
            req.user.id,
            req.params.id
        );
        res.status(200).json({
            success: true,
            data: subscription,
        });
    } catch (error) {
        next(error);
    }
};

const updateSubscription = async (req, res, next) => {
    try {
        const subscription = await subscriptionService.updateSubscription(
            req.user.id,
            req.params.id,
            req.body
        );
        res.status(200).json({
            success: true,
            data: subscription,
        });
    } catch (error) {
        next(error);
    }
};

const cancelSubscription = async (req, res, next) => {
    try {
        const subscription = await subscriptionService.cancelSubscription(
            req.user.id,
            req.params.id
        );
        res.status(200).json({
            success: true,
            message: "Subscription cancelled successfully",
            data: subscription,
        });
    } catch (error) {
        next(error);
    }
};

const getSubscriptionSummary = async (req, res, next) => {
    try {
        const summary = await subscriptionService.getSubscriptionSummary(req.user.id);
        res.status(200).json({
            success: true,
            data: summary,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createSubscription,
    listSubscriptions,
    getSubscriptionById,
    updateSubscription,
    cancelSubscription,
    getSubscriptionSummary,
};
