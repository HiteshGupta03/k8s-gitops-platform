jest.mock("../src/config/database", () => ({
    execute: jest.fn(),
    query: jest.fn()
}));

const request = require("supertest");
const app = require("../app");
const pool = require("../src/config/database");

const testCake = {
    id: 1,
    name: "Chocolate Truffle Cake",
    category: "Chocolate",
    price: "699.00",
    description: "Rich chocolate truffle cake",
    image: "https://example.test/chocolate.jpg",
    is_available: 1,
    price_250g: "399.00",
    price_1kg: "1199.00"
};

const testVariant = [
    {
        id: 1,
        weight_grams: 250,
        price: "399.00"
    },
    {
        id: 2,
        weight_grams: 1000,
        price: "1199.00"
    }
];

beforeEach(() => {
    jest.resetAllMocks();
});

afterEach(() => {
    jest.restoreAllMocks();
});

describe("Catalog Service API Tests", () => {

    // 1. HEALTH CHECK
    test("GET /health should return service status", async () => {
        const response = await request(app).get("/health");

        expect(response.statusCode).toBe(200);
        expect(response.body.status).toBe("ok");
        expect(response.body.service).toBe("catalog-service");
    });

    // 2. DATABASE READINESS
    test("GET /ready should confirm database connection", async () => {
        pool.query.mockResolvedValue([[{ result: 1 }], []]);

        const response = await request(app).get("/ready");

        expect(response.statusCode).toBe(200);
        expect(response.body.database).toBe("connected");
    });

    // 3. DATABASE UNAVAILABLE
    test("GET /ready should return 503 when database is unavailable", async () => {
        pool.query.mockRejectedValue(
            new Error("Database unavailable")
        );

        jest.spyOn(console, "error").mockImplementation(() => {});

        const response = await request(app).get("/ready");

        expect(response.statusCode).toBe(503);
        expect(response.body.status).toBe("not ready");
        expect(response.body.database).toBe("disconnected");
    });

    // 4. GET ALL CATEGORIES
    test("GET /api/categories should return active categories", async () => {
        const categories = [
            {
                id: 1,
                name: "Chocolate",
                slug: "chocolate",
                description: "Chocolate cakes"
            },
            {
                id: 2,
                name: "Classic",
                slug: "classic",
                description: "Classic cakes"
            }
        ];

        pool.execute.mockResolvedValueOnce([categories, []]);

        const response = await request(app).get("/api/categories");

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveLength(2);
        expect(response.body[0].name).toBe("Chocolate");
    });

    // 5. GET ALL CAKES
    test("GET /api/cakes should return available cakes", async () => {
        pool.execute.mockResolvedValueOnce([[testCake], []]);

        const response = await request(app).get("/api/cakes");

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveLength(1);
        expect(response.body[0].name).toBe("Chocolate Truffle Cake");
    });

    // 6. CATEGORY FILTER
    test("GET /api/cakes should filter cakes by category", async () => {
        pool.execute.mockResolvedValueOnce([[testCake], []]);

        const response = await request(app)
            .get("/api/cakes?category=chocolate");

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveLength(1);

        expect(pool.execute.mock.calls[0][1]).toEqual([
            "chocolate",
            "chocolate"
        ]);
    });

    // 7. SEARCH CAKES
    test("GET /api/cakes should search by cake name", async () => {
        pool.execute.mockResolvedValueOnce([[testCake], []]);

        const response = await request(app)
            .get("/api/cakes?search=Truffle");

        expect(response.statusCode).toBe(200);
        expect(response.body[0].name).toContain("Truffle");

        expect(pool.execute.mock.calls[0][1]).toEqual([
            "%Truffle%",
            "%Truffle%"
        ]);
    });

    // 8. GET CAKE BY ID
    test("GET /api/cakes/:id should return cake and variants", async () => {
        pool.execute
            .mockResolvedValueOnce([[testCake], []])
            .mockResolvedValueOnce([testVariant, []]);

        const response = await request(app).get("/api/cakes/1");

        expect(response.statusCode).toBe(200);
        expect(response.body.name).toBe("Chocolate Truffle Cake");
        expect(response.body.variants).toHaveLength(2);
        expect(response.body.variants[0].weight_grams).toBe(250);
        expect(response.body.variants[1].weight_grams).toBe(1000);
    });

    // 9. INVALID CAKE ID
    test("GET /api/cakes/:id should reject invalid IDs", async () => {
        const response = await request(app).get("/api/cakes/abc");

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe("Invalid cake ID");
        expect(pool.execute).not.toHaveBeenCalled();
    });

    // 10. CAKE NOT FOUND
    test("GET /api/cakes/:id should return 404 when cake does not exist", async () => {
        pool.execute.mockResolvedValueOnce([[], []]);

        const response = await request(app).get("/api/cakes/9999");

        expect(response.statusCode).toBe(404);
        expect(response.body.message).toBe("Cake not found");
    });

    // 11. UNKNOWN ROUTE
    test("Unknown endpoint should return 404", async () => {
        const response = await request(app).get("/api/unknown");

        expect(response.statusCode).toBe(404);
        expect(response.body.message).toBe("Route not found");
    });

});