const pool = require("../config/database");
const catalogClient = require("../clients/catalog.client");

function createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

function toPaise(value) {
    const price = String(value);

    if (!/^\d+(\.\d{1,2})?$/.test(price)) {
        throw createError("Invalid price returned by Catalog Service", 502);
    }

    const [rupees, fraction = ""] = price.split(".");
    const paise = Number(rupees) * 100 +
        Number((fraction + "00").slice(0, 2));

    if (!Number.isSafeInteger(paise) || paise < 0) {
        throw createError("Invalid product price", 502);
    }

    return paise;
}

function formatPrice(paise) {
    return `${Math.floor(paise / 100)}.${String(paise % 100).padStart(2, "0")}`;
}

function normalizeWeight(weight) {
    const normalized = (
        typeof weight === "string" && weight.trim()
            ? weight.trim().toLowerCase()
            : "500g"
    );

    const weights = {
        "250g": "250g",
        "500g": "500g",
        "1kg": "1Kg"
    };

    if (!weights[normalized]) {
        throw createError(
            "Invalid weight. Allowed weights: 250g, 500g, 1Kg",
            400
        );
    }

    return weights[normalized];
}

async function prepareOrderItems(items) {
    if (!Array.isArray(items) || items.length === 0) {
        throw createError("Your cart is empty.", 400);
    }

    if (items.length > 20) {
        throw createError("Maximum 20 items per order are allowed.", 400);
    }

    const preparedItems = await Promise.all(
        items.map(async (item) => {
            if (
                !item ||
                typeof item.name !== "string" ||
                !item.name.trim() ||
                item.name.length > 150
            ) {
                throw createError("Invalid cake details", 400);
            }

            const weight = normalizeWeight(item.weight);
            const quantity = Number(item.quantity);

            if (
                !Number.isInteger(quantity) ||
                quantity < 1 ||
                quantity > 50
            ) {
                throw createError(
                    `Invalid quantity for ${item.name}`,
                    400
                );
            }

            const cake = await catalogClient.getCakeByName(item.name.trim());

            let selectedPrice;

            if (weight === "250g") {
                const variant = cake.variants.find(
                    variant => variant.weight_grams === 250
                );

                if (!variant) {
                    throw createError(
                        `250g variant unavailable for ${cake.name}`,
                        400
                    );
                }

                selectedPrice = variant.price;

            } else if (weight === "1Kg") {
                const variant = cake.variants.find(
                    variant => variant.weight_grams === 1000
                );

                if (!variant) {
                    throw createError(
                        `1Kg variant unavailable for ${cake.name}`,
                        400
                    );
                }

                selectedPrice = variant.price;

            } else {
                selectedPrice = cake.price;
            }

            const pricePaise = toPaise(selectedPrice);

            if (pricePaise <= 0) {
                throw createError(
                    `Invalid price for ${cake.name}`,
                    400
                );
            }

            return {
                cakeId: cake.id,
                cakeName: cake.name,
                weight,
                price: formatPrice(pricePaise),
                quantity,
                itemTotalPaise: pricePaise * quantity
            };
        })
    );

    return preparedItems;
}

async function createOrder(userId, data) {
    const {
        fullName,
        mobile,
        deliveryAddress,
        pincode,
        items
    } = data || {};

    if (
        typeof fullName !== "string" ||
        typeof mobile !== "string" ||
        typeof deliveryAddress !== "string" ||
        typeof pincode !== "string"
    ) {
        throw createError("Please provide valid delivery details.", 400);
    }

    const customerName = fullName.trim();
    const customerMobile = mobile.trim();
    const customerAddress = deliveryAddress.trim();
    const customerPincode = pincode.trim();

    if (
        !customerName ||
        !customerMobile ||
        !customerAddress ||
        !customerPincode
    ) {
        throw createError("Please fill all delivery details.", 400);
    }

    if (
        customerName.length > 100 ||
        customerMobile.length > 15
    ) {
        throw createError("Delivery details exceed allowed length.", 400);
    }

    if (!/^\d{10}$/.test(customerMobile)) {
        throw createError("Enter a valid 10-digit mobile number.", 400);
    }

    if (!/^\d{6}$/.test(customerPincode)) {
        throw createError("Enter a valid 6-digit pincode.", 400);
    }

    if (!Number.isSafeInteger(userId) || userId <= 0) {
        throw createError("Invalid customer identity.", 401);
    }

    const orderItems = await prepareOrderItems(items);

    const totalPaise = orderItems.reduce(
        (total, item) => total + item.itemTotalPaise,
        0
    );

    if (
        !Number.isSafeInteger(totalPaise) ||
        totalPaise <= 0 ||
        totalPaise > 9999999999
    ) {
        throw createError(
            "Order total is invalid or exceeds the allowed limit.",
            400
        );
    }

    let connection;

    try {
        connection = await pool.getConnection();

        await connection.beginTransaction();

        const [orderResult] = await connection.execute(
            `INSERT INTO orders
                (user_id, full_name, mobile, delivery_address,
                 pincode, total_amount, status)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                customerName,
                customerMobile,
                customerAddress,
                customerPincode,
                formatPrice(totalPaise),
                "Pending"
            ]
        );

        const orderId = orderResult.insertId;

        for (const item of orderItems) {
            await connection.execute(
                `INSERT INTO order_items
                    (order_id, cake_id, cake_name, weight, price, quantity)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    orderId,
                    item.cakeId,
                    item.cakeName,
                    item.weight,
                    item.price,
                    item.quantity
                ]
            );
        }

        await connection.commit();

        return {
            message: "Order placed successfully!",
            orderId,
            totalAmount: Number(formatPrice(totalPaise))
        };

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        throw error;

    } finally {
        if (connection) {
            connection.release();
        }
    }
}

module.exports = {
    createOrder,
    prepareOrderItems
};
