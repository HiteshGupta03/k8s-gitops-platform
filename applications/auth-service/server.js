
require("dotenv").config();

const app = require("./app");
const pool = require("./src/config/database");

const PORT = Number(process.env.PORT) || 5001;

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error(
        "JWT_SECRET must contain at least 32 characters."
    );
}

const server = app.listen(PORT, () => {
    console.log(`Auth Service running on port ${PORT}`);
});

// Graceful shutdown
async function shutdown() {
    console.log("Shutting down Auth Service...");

    server.close(async () => {
        await pool.end();
        console.log("Auth Service stopped.");
        process.exit(0);
    });
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
