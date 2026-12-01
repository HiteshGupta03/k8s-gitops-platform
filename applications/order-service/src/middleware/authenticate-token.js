const authClient = require("../clients/auth.client");

async function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access token required"
        });
    }

    const token = authHeader.slice(7).trim();

    if (!token) {
        return res.status(401).json({
            message: "Invalid token"
        });
    }

    try {
        const user = await authClient.getCurrentUser(token);

        req.user = user;

        next();
    } catch (error) {
        next(error);
    }
}

module.exports = authenticateToken;
