
const AUTH_SERVICE_URL =
    process.env.AUTH_SERVICE_URL || "http://127.0.0.1:5001";

async function getCurrentUser(accessToken) {
    let response;

    try {
        response = await fetch(
            `${AUTH_SERVICE_URL.replace(/\/+$/, "")}/api/me`,
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${accessToken}`
                },
                signal: AbortSignal.timeout(5000)
            }
        );
    } catch (error) {
        const serviceError = new Error(
            "Authentication service unavailable"
        );
        serviceError.statusCode = 503;
        throw serviceError;
    }

    if (response.status === 401 || response.status === 404) {
        const error = new Error("Invalid or expired access token");
        error.statusCode = 401;
        throw error;
    }

    if (!response.ok) {
        const error = new Error("Authentication service unavailable");
        error.statusCode = 503;
        throw error;
    }

    let data;

    try {
        data = await response.json();
    } catch {
        const error = new Error("Invalid authentication service response");
        error.statusCode = 502;
        throw error;
    }

    const user = data.user;

    if (
        !user ||
        !Number.isSafeInteger(user.id) ||
        user.id <= 0 ||
        !["user", "admin"].includes(user.role)
    ) {
        const error = new Error("Invalid authenticated user");
        error.statusCode = 502;
        throw error;
    }

    return user;
}

module.exports = {
    getCurrentUser
};