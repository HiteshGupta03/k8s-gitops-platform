function errorHandler(err, req, res, next) {
    console.error("Order Service error:", err);

    if (res.headersSent) {
        return next(err);
    }

    const statusCode = err.statusCode || 500;

    res.status(statusCode).json({
        message: statusCode >= 500
            ? "Internal server error"
            : err.message
    });
}

module.exports = errorHandler;
