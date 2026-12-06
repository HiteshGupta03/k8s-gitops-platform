jest.mock("../src/config/database", () => ({
    execute: jest.fn(),
    query: jest.fn(),
    getConnection: jest.fn()
}));

jest.mock("../src/clients/catalog.client", () => ({
    getCakeByName: jest.fn()
}));

const pool = require("../src/config/database");
const catalogClient = require("../src/clients/catalog.client");

const {
    createOrder,
    prepareOrderItems
} = require("../src/services/order.service");

const {
    getMyOrders,
    getOrderById,
    updateOrderStatus
} = require("../src/services/order-management.service");

const testCake = {
    id: 11,
    name: "Chocolate Truffle Cake",
    price: "699.00",
    variants: [
        { weight_grams: 250, price: "399.00" },
        { weight_grams: 1000, price: "1199.00" }
    ]
};

const validOrderData = {
    fullName: "Test Customer",
    mobile: "9876543210",
    deliveryAddress: "Mumbai, Maharashtra",
    pincode: "400001",
    items: [
        {
            name: "Chocolate Truffle Cake",
            weight: "500g",
            quantity: 2
        }
    ]
};

function createMockConnection() {
    return {
        beginTransaction: jest.fn().mockResolvedValue(undefined),
        execute: jest.fn(),
        commit: jest.fn().mockResolvedValue(undefined),
        rollback: jest.fn().mockResolvedValue(undefined),
        release: jest.fn()
    };
}

beforeEach(() => {
    jest.clearAllMocks();
});

describe("Order Service - Order Creation", () => {
    test("should reject an empty cart", async () => {
        await expect(
            prepareOrderItems([])
        ).rejects.toMatchObject({
            message: "Your cart is empty.",
            statusCode: 400
        });

        expect(catalogClient.getCakeByName).not.toHaveBeenCalled();
    });

    test("should reject an invalid mobile number", async () => {
        const data = {
            ...validOrderData,
            mobile: "12345"
        };

        await expect(
            createOrder(7, data)
        ).rejects.toMatchObject({
            message: "Enter a valid 10-digit mobile number.",
            statusCode: 400
        });

        expect(pool.getConnection).not.toHaveBeenCalled();
        expect(catalogClient.getCakeByName).not.toHaveBeenCalled();
    });

    test("should create an order with the correct total price", async () => {
        const connection = createMockConnection();

        catalogClient.getCakeByName.mockResolvedValue(testCake);

        connection.execute
            .mockResolvedValueOnce([{ insertId: 42 }, []])
            .mockResolvedValueOnce([{ affectedRows: 1 }, []]);

        pool.getConnection.mockResolvedValue(connection);

        const result = await createOrder(7, validOrderData);

        expect(result).toEqual({
            message: "Order placed successfully!",
            orderId: 42,
            totalAmount: 1398
        });

        expect(connection.beginTransaction).toHaveBeenCalledTimes(1);

        expect(connection.execute).toHaveBeenNthCalledWith(
            1,
            expect.stringContaining("INSERT INTO orders"),
            [
                7,
                "Test Customer",
                "9876543210",
                "Mumbai, Maharashtra",
                "400001",
                "1398.00",
                "Pending"
            ]
        );

        expect(connection.execute).toHaveBeenNthCalledWith(
            2,
            expect.stringContaining("INSERT INTO order_items"),
            [
                42,
                11,
                "Chocolate Truffle Cake",
                "500g",
                "699.00",
                2
            ]
        );

        expect(connection.commit).toHaveBeenCalledTimes(1);
        expect(connection.rollback).not.toHaveBeenCalled();
        expect(connection.release).toHaveBeenCalledTimes(1);
    });

    test("should rollback the transaction when inserting order items fails", async () => {
        const connection = createMockConnection();

        catalogClient.getCakeByName.mockResolvedValue(testCake);

        connection.execute
            .mockResolvedValueOnce([{ insertId: 43 }, []])
            .mockRejectedValueOnce(new Error("Order item insert failed"));

        pool.getConnection.mockResolvedValue(connection);

        await expect(
            createOrder(7, validOrderData)
        ).rejects.toThrow("Order item insert failed");

        expect(connection.rollback).toHaveBeenCalledTimes(1);
        expect(connection.commit).not.toHaveBeenCalled();
        expect(connection.release).toHaveBeenCalledTimes(1);
    });

    test("should reject an invalid quantity", async () => {
        const items = [
            {
                name: "Chocolate Truffle Cake",
                weight: "500g",
                quantity: 0
            }
        ];

        await expect(
            prepareOrderItems(items)
        ).rejects.toMatchObject({
            statusCode: 400
        });

        expect(catalogClient.getCakeByName).not.toHaveBeenCalled();
    });
});

describe("Order Service - Order Management", () => {
    test("should return customer orders with their items", async () => {
        const orders = [
            {
                id: 10,
                user_id: 7,
                status: "Pending"
            }
        ];

        const items = [
            {
                id: 1,
                order_id: 10,
                cake_name: "Chocolate Truffle Cake",
                quantity: 2
            }
        ];

        pool.query
            .mockResolvedValueOnce([orders, []])
            .mockResolvedValueOnce([items, []]);

        const result = await getMyOrders(7);

        expect(result).toHaveLength(1);
        expect(result[0].id).toBe(10);
        expect(result[0].items).toEqual(items);

        expect(pool.query).toHaveBeenCalledTimes(2);
    });

    test("should reject an invalid order ID", async () => {
        await expect(
            getOrderById("invalid", 7)
        ).rejects.toMatchObject({
            message: "Invalid order ID",
            statusCode: 400
        });

        expect(pool.query).not.toHaveBeenCalled();
    });

    test("should reject an unsupported order status", async () => {
        await expect(
            updateOrderStatus(10, "Shipped")
        ).rejects.toMatchObject({
            message: "Invalid order status",
            statusCode: 400
        });

        expect(pool.query).not.toHaveBeenCalled();
    });
});