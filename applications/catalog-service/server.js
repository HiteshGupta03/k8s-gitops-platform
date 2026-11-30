require("dotenv").config();

const app = require("./app");
const pool = require("./src/config/database");

const PORT = Number(process.env.PORT || 5002);

const server = app.listen(PORT, () => {
    console.log(`Catalog Service running on port ${PORT}`);
});

// Graceful shutdown
async function shutdown(signal) {
    console.log(`${signal} received. Shutting down Catalog Service...`);

    server.close(async () => {
        try {
            await pool.end();
            console.log("Database connections closed.");
            process.exitCode = 0;
        } catch (error) {
            console.error("Shutdown error:", error.message);
            process.exitCode = 1;
        }
    });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));