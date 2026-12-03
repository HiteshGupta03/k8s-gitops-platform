const express = require("express");
const helmet = require("helmet");
const cors = require("cors");

const pool = require("./src/config/database");
const errorHandler = require("./src/middleware/error-handler");

const catalogRoutes = require("./src/routes/catalog.routes");

const app = express();

const {
    metricsMiddleware,
    metricsHandler
} = require("./src/monitoring/metrics");

// Security middleware
app.use(helmet());
app.use(cors());

// Prometheus HTTP metrics collection
app.use(metricsMiddleware);

// Request body parsing
app.use(express.json({ limit: "10kb" }));

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        service: "catalog-service"
    });
});

// Prometheus metrics endpoint
app.get("/metrics", metricsHandler);

// Database readiness check
app.get("/ready", async (req, res) => {
    try {
        await pool.query("SELECT 1");

        res.status(200).json({
            status: "ready",
            service: "catalog-service",
            database: "connected"
        });
    } catch (error) {
        console.error("Database readiness check failed:", error.message);

        res.status(503).json({
            status: "not ready",
            service: "catalog-service",
            database: "disconnected"
        });
    }
});

app.use("/api", catalogRoutes);

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// Centralized error handling
app.use(errorHandler);

module.exports = app;