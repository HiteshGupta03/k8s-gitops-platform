const pool = require("../config/database");

const VALID_STATUSES = [
    "Pending",
    "Confirmed",
    "Preparing",
    "Out for Delivery",
    "Delivered",
    "Cancelled"
];

function createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

function validateOrderId(value) {
    const id = Number(value);

    if (!Number.isSafeInteger(id) || id <= 0) {
        throw createError("Invalid order ID", 400);
    }

    return id;
}

async function attachOrderItems(orders) {
    if (orders.length === 0) {
        return [];
    }

    const ids = orders.map((order) => order.id);
    const placeholders = ids.map(() => "?").join(", ");

    const [items] = await pool.query(
        `SELECT id, order_id, cake_id, cake_name, weight, price, quantity
         FROM order_items
         WHERE order_id IN (${placeholders})
         ORDER BY id ASC`,
        ids
    );

    const itemsByOrder = new Map();

    for (const item of items) {
        if (!itemsByOrder.has(item.order_id)) {
            itemsByOrder.set(item.order_id, []);
        }

        itemsByOrder.get(item.order_id).push(item);
    }

    return orders.map((order) => ({
        ...order,
        items: itemsByOrder.get(order.id) || []
    }));
}

async function getMyOrders(userId) {
    const [orders] = await pool.query(
        `SELECT * FROM orders
         WHERE user_id = ?
         ORDER BY created_at DESC`,
        [userId]
    );

    return attachOrderItems(orders);
}

async function getOrderById(orderId, userId) {
    const id = validateOrderId(orderId);

    const [orders] = await pool.query(
        `SELECT * FROM orders
         WHERE id = ? AND user_id = ?
         LIMIT 1`,
        [id, userId]
    );

    if (orders.length === 0) {
        throw createError("Order not found", 404);
    }

    return (await attachOrderItems(orders))[0];
}

async function getAdminOrders() {
    const [orders] = await pool.query(
        `SELECT * FROM orders
         ORDER BY created_at DESC`
    );

    return attachOrderItems(orders);
}

async function getAdminOrderById(orderId) {
    const id = validateOrderId(orderId);

    const [orders] = await pool.query(
        "SELECT * FROM orders WHERE id = ? LIMIT 1",
        [id]
    );

    if (orders.length === 0) {
        throw createError("Order not found", 404);
    }

    return (await attachOrderItems(orders))[0];
}

async function updateOrderStatus(orderId, status) {
    const id = validateOrderId(orderId);

    if (!VALID_STATUSES.includes(status)) {
        throw createError("Invalid order status", 400);
    }

    const [result] = await pool.query(
        `UPDATE orders
         SET status = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [status, id]
    );

    if (result.affectedRows === 0) {
        throw createError("Order not found", 404);
    }

    return getAdminOrderById(id);
}

module.exports = {
    getMyOrders,
    getOrderById,
    getAdminOrders,
    getAdminOrderById,
    updateOrderStatus
};