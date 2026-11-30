
const bcrypt = require("bcrypt");
const pool = require("../config/database");
const { generateToken } = require("../utils/jwt");

function createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

// =====================================
// REGISTER USER
// =====================================

async function registerUser(data) {
    let { name, userId, email, password } = data || {};

    if (
        typeof name !== "string" ||
        typeof userId !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string"
    ) {
        throw createError("Invalid registration details", 400);
    }

    name = name.trim();
    userId = userId.trim();
    email = email.trim().toLowerCase();

    if (!name || !userId || !email || !password) {
        throw createError("Please fill all fields", 400);
    }

    if (name.length > 100 || userId.length > 50 || email.length > 150) {
        throw createError("One or more fields exceed the allowed length", 400);
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw createError("Please enter a valid email address", 400);
    }

    if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
        throw createError("Password must be at least 8 characters and no more than 72 UTF-8 bytes", 400);
    }

    const [existingUsers] = await pool.execute(
        "SELECT id, user_id, email FROM users WHERE user_id = ? OR email = ?",
        [userId, email]
    );

    if (existingUsers.length > 0) {
        const duplicate = existingUsers[0];

        if (duplicate.user_id === userId) {
            throw createError("User ID already registered", 409);
        }

        throw createError("Email already registered", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    try {
        const [result] = await pool.execute(
            `INSERT INTO users (name, user_id, email, password)
             VALUES (?, ?, ?, ?)`,
            [name, userId, email, hashedPassword]
        );

        return {
            message: "Account created successfully!",
            userId: result.insertId
        };

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            throw createError("User ID or email already registered", 409);
        }

        throw error;
    }
}

// =====================================
// LOGIN USER
// =====================================

async function loginUser(data) {
    const { userId, password } = data || {};

    if (
        typeof userId !== "string" ||
        typeof password !== "string" ||
        !userId.trim() ||
        !password
    ) {
        throw createError("Please enter user ID and password", 400);
    }

    const [users] = await pool.execute(
        `SELECT id, name, user_id, email, password, role
         FROM users
         WHERE user_id = ?
         LIMIT 1`,
        [userId.trim()]
    );

    if (users.length === 0) {
        throw createError("Invalid user ID or password", 401);
    }

    const user = users[0];

    const passwordMatch = await bcrypt.compare(
        password,
        user.password
    );

    if (!passwordMatch) {
        throw createError("Invalid user ID or password", 401);
    }

    const token = generateToken({
        id: user.id,
        role: user.role
    });

    return {
        message: "Login successful!",
        token,
        user: {
            id: user.id,
            name: user.name,
            user_id: user.user_id,
            email: user.email,
            role: user.role
        }
    };
}

async function getUserById(userId) {
  const [users] = await pool.execute(
    `SELECT id, name, user_id, email, role
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [userId]
  );

  return users[0] || null;
}

module.exports = {
  registerUser,
  loginUser,
  getUserById
};
