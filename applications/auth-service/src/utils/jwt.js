
const jwt = require("jsonwebtoken");

function generateToken(user) {
    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) {
        throw new Error("Invalid JWT configuration");
    }

    return jwt.sign(
        {
            id: user.id,
            role: user.role
        },
        secret,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1h",
            algorithm: "HS256"
        }
    );
}

module.exports = { generateToken };
