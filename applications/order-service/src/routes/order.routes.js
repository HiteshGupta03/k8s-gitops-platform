const express = require("express");

const authenticateToken = require("../middleware/authenticate-token");
const authorizeAdmin = require("../middleware/authorize-admin");
const orderController = require("../controllers/order.controller");

const router = express.Router();

// Customer routes
router.post("/orders", authenticateToken, orderController.createOrder);

router.get("/orders/my-orders", authenticateToken, orderController.getMyOrders);

router.get("/orders/:id", authenticateToken, orderController.getOrderById);

// Admin routes
router.get(
    "/admin/orders",
    authenticateToken,
    authorizeAdmin,
    orderController.getAdminOrders
);

router.get(
    "/admin/orders/:id",
    authenticateToken,
    authorizeAdmin,
    orderController.getAdminOrderById
);

router.patch(
    "/orders/:id/status",
    authenticateToken,
    authorizeAdmin,
    orderController.updateOrderStatus
);

module.exports = router;