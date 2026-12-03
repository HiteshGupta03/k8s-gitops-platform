
const client = require("@prometheus-io/client");

// Create a dedicated Prometheus registry.
const register = new client.Registry();

// Collect Node.js runtime metrics.
client.collectDefaultMetrics({
    register,
    prefix: "catalog_service_"
});

// Total HTTP requests handled by Catalog Service.
const httpRequestsTotal = new client.Counter({
    name: "catalog_service_http_requests_total",
    help: "Total number of HTTP requests handled by Catalog Service.",
    labelNames: ["method", "route", "status_code"],
    registers: [register]
});

// HTTP request response duration.
const httpRequestDurationSeconds = new client.Histogram({
    name: "catalog_service_http_request_duration_seconds",
    help: "HTTP request duration in seconds.",
    labelNames: ["method", "route", "status_code"],
    buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
    registers: [register]
});

// Express middleware to collect HTTP metrics.
function metricsMiddleware(req, res, next) {
    const startTime = process.hrtime.bigint();

    res.once("finish", () => {
        // Exclude the Prometheus scrape endpoint.
        if (req.path === "/metrics") {
            return;
        }

        // Use route templates instead of raw URLs
        // to avoid high-cardinality metric labels.
        const route = typeof req.route?.path === "string"
            ? req.route.path
            : "unmatched";

        const labels = {
            method: req.method,
            route,
            status_code: String(res.statusCode)
        };

        const duration =
            Number(process.hrtime.bigint() - startTime) / 1e9;

        httpRequestsTotal.inc(labels);
        httpRequestDurationSeconds.observe(labels, duration);
    });

    next();
}

// Handler for the /metrics endpoint.
async function metricsHandler(req, res, next) {
    try {
        const metrics = await register.metrics();

        res.setHeader("Content-Type", client.prometheusContentType);
        res.status(200).send(metrics);
    } catch (error) {
        next(error);
    }
}

module.exports = {
    metricsMiddleware,
    metricsHandler
};