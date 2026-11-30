jest.mock("../src/config/database", () => ({
    execute: jest.fn(),
    query: jest.fn()
}));

jest.mock("bcrypt", () => ({
    hash: jest.fn(),
    compare: jest.fn()
}));

process.env.JWT_SECRET =
    "jest-test-secret-for-auth-service-only-2026";

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");
const pool = require("../src/config/database");
const bcrypt = require("bcrypt");

const testUser = {
    id: 7,
    name: "Test User",
    user_id: "test_user",
    email: "test@example.test",
    password: "$2b$12$fakehashedpassword",
    role: "user"
};

beforeEach(() => {
    jest.resetAllMocks();
});

describe("Auth Service API Tests", () => {

    // HEALTH CHECK
    test("GET /health should return service status", async () => {
        const response = await request(app).get("/health");

        expect(response.statusCode).toBe(200);
        expect(response.body.status).toBe("ok");
        expect(response.body.service).toBe("auth-service");
    });

    // DATABASE READINESS
    test("GET /ready should confirm database connection", async () => {
        pool.query.mockResolvedValue([[{ result: 1 }], []]);

        const response = await request(app).get("/ready");

        expect(response.statusCode).toBe(200);
        expect(response.body.database).toBe("connected");
    });

    // USER REGISTRATION
    test("POST /api/register should register a new user", async () => {
        pool.execute
            .mockResolvedValueOnce([[], []])
            .mockResolvedValueOnce([{ insertId: 42 }, []]);

        bcrypt.hash.mockResolvedValue("$2b$12$testhash");

        const response = await request(app)
            .post("/api/register")
            .send({
                name: "Test User",
                userId: "new_test_user",
                email: "new@example.test",
                password: "StrongPass#2026"
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.userId).toBe(42);
        expect(bcrypt.hash).toHaveBeenCalledWith(
            "StrongPass#2026",
            12
        );
    });

    // INVALID REGISTRATION
    test("POST /api/register should reject invalid details", async () => {
        const response = await request(app)
            .post("/api/register")
            .send({
                name: "",
                userId: "test",
                email: "invalid-email",
                password: "123"
            });

        expect(response.statusCode).toBe(400);
        expect(pool.execute).not.toHaveBeenCalled();
    });

    // DUPLICATE REGISTRATION
    test("POST /api/register should reject an existing user ID", async () => {
        pool.execute.mockResolvedValueOnce([
            [{
                id: 1,
                user_id: "existing_user",
                email: "existing@example.test"
            }],
            []
        ]);

        const response = await request(app)
            .post("/api/register")
            .send({
                name: "Existing User",
                userId: "existing_user",
                email: "another@example.test",
                password: "StrongPass#2026"
            });

        expect(response.statusCode).toBe(409);
    });

    // SUCCESSFUL LOGIN
    test("POST /api/login should return a JWT for valid credentials", async () => {
        pool.execute.mockResolvedValueOnce([
            [testUser],
            []
        ]);

        bcrypt.compare.mockResolvedValue(true);

        const response = await request(app)
            .post("/api/login")
            .send({
                userId: "test_user",
                password: "StrongPass#2026"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.token).toBeDefined();
        expect(response.body.user.role).toBe("user");
        expect(response.body.user.password).toBeUndefined();
    });

    // INVALID LOGIN
    test("POST /api/login should reject an incorrect password", async () => {
        pool.execute.mockResolvedValueOnce([
            [testUser],
            []
        ]);

        bcrypt.compare.mockResolvedValue(false);

        const response = await request(app)
            .post("/api/login")
            .send({
                userId: "test_user",
                password: "WrongPassword"
            });

        expect(response.statusCode).toBe(401);
    });

    // MISSING TOKEN
    test("GET /api/me should reject requests without a JWT", async () => {
        const response = await request(app).get("/api/me");

        expect(response.statusCode).toBe(401);
        expect(response.body.message).toBe("Access token required");
    });

    // INVALID TOKEN
    test("GET /api/me should reject an invalid JWT", async () => {
        const response = await request(app)
            .get("/api/me")
            .set("Authorization", "Bearer invalid-token");

        expect(response.statusCode).toBe(401);
    });

    // CURRENT USER PROFILE
    test("GET /api/me should return the authenticated user's profile", async () => {
        const token = jwt.sign(
            { id: testUser.id, role: testUser.role },
            process.env.JWT_SECRET,
            { algorithm: "HS256", expiresIn: "1h" }
        );

        pool.execute.mockResolvedValueOnce([
            [{
                id: testUser.id,
                name: testUser.name,
                user_id: testUser.user_id,
                email: testUser.email,
                role: testUser.role
            }],
            []
        ]);

        const response = await request(app)
            .get("/api/me")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.user.id).toBe(testUser.id);
        expect(response.body.user.user_id).toBe(testUser.user_id);
        expect(response.body.user.role).toBe("user");
    });

});