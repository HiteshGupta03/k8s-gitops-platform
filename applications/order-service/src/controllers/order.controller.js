const orderService = require("../services/order.service");
const managementService = require("../services/order-management.service");

async function createOrder(req, res, next) {
    try {
        const result = await orderService.createOrder(
            req.user.id,
            req.body
        );

        return res.status(201).json(result);
    } catch (error) {
        next(error);
    }
}

async function getMyOrders(req, res, next) {
    try {
        const orders = await managementService.getMyOrders(req.user.id);
        return res.status(200).json(orders);
    } catch (error) {
        next(error);
    }
}

async function getOrderById(req, res, next) {
    try {
        const order = await managementService.getOrderById(
            req.params.id,
            req.user.id
        );

        return res.status(200).json(order);
    } catch (error) {
        next(error);
    }
}

async function getAdminOrders(req, res, next) {
    try {
        const orders = await managementService.getAdminOrders();
        return res.status(200).json(orders);
    } catch (error) {
        next(error);
    }
}

async function getAdminOrderById(req, res, next) {
    try {
        const order = await managementService.getAdminOrderById(
            req.params.id
        );

        return res.status(200).json(order);
    } catch (error) {
        next(error);
    }
}

async function updateOrderStatus(req, res, next) {
    try {
        const order = await managementService.updateOrderStatus(
            req.params.id,
            req.body.status
        );

        return res.status(200).json({
            message: "Order status updated successfully",
            order
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    createOrder,
    getMyOrders,
    getOrderById,
    getAdminOrders,
    getAdminOrderById,
    updateOrderStatus
};