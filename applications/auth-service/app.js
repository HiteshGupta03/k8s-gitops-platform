
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");

const pool = require("./src/config/database");
const errorHandler = require("./src/middleware/error-handler");

const app = express();

const authRoutes = require("./src/routes/auth.routes");

const {
    metricsMiddleware,
    metricsHandler
} = require("./src/monitoring/metrics");

// Security and middleware
app.use(helmet());
app.use(cors());

// Prometheus HTTP metrics collection
app.use(metricsMiddleware);

app.use(express.json({ limit: "10kb" }));


// Application health check
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        service: "auth-service"
    });
});

// Prometheus metrics endpoint
app.get("/metrics", metricsHandler);

app.use("/api", authRoutes);

// Database readiness check
app.get("/ready", async (req, res) => {
    try {
        await pool.query("SELECT 1");

        res.status(200).json({
            status: "ready",
            service: "auth-service",
            database: "connected"
        });
    } catch (error) {
        console.error("Database readiness check failed:", error.message);

        res.status(503).json({
            status: "not ready",
            service: "auth-service",
            database: "disconnected"
        });
    }
});

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// Centralized error handling
app.use(errorHandler);

module.exports = app;
