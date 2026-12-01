
const CATALOG_SERVICE_URL =
    (process.env.CATALOG_SERVICE_URL || "http://127.0.0.1:5002")
        .replace(/\/+$/, "");

function createServiceError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

async function requestCatalog(path) {
    let response;

    try {
        response = await fetch(
            `${CATALOG_SERVICE_URL}${path}`,
            {
                headers: {
                    Accept: "application/json"
                },
                signal: AbortSignal.timeout(5000)
            }
        );
    } catch {
        throw createServiceError(
            "Catalog service unavailable",
            503
        );
    }

    if (response.status === 404) {
        throw createServiceError("Cake not found", 404);
    }

    if (!response.ok) {
        throw createServiceError(
            "Catalog service request failed",
            503
        );
    }

    try {
        return await response.json();
    } catch {
        throw createServiceError(
            "Invalid catalog service response",
            502
        );
    }
}

async function getCakeById(cakeId) {
    if (!Number.isSafeInteger(cakeId) || cakeId <= 0) {
        throw createServiceError("Invalid cake ID", 400);
    }

    const cake = await requestCatalog(`/api/cakes/${cakeId}`);

    if (
        !cake ||
        cake.id !== cakeId ||
        typeof cake.name !== "string" ||
        !Array.isArray(cake.variants)
    ) {
        throw createServiceError(
            "Invalid catalog service response",
            502
        );
    }

    return cake;
}

async function getCakeByName(name) {
    if (typeof name !== "string" || !name.trim()) {
        throw createServiceError("Cake name is required", 400);
    }

    const searchPath =
        `/api/cakes?search=${encodeURIComponent(name.trim())}`;

    const cakes = await requestCatalog(searchPath);

    if (!Array.isArray(cakes)) {
        throw createServiceError(
            "Invalid catalog service response",
            502
        );
    }

    const matchingCake = cakes.find(
        cake =>
            typeof cake.name === "string" &&
            cake.name.trim().toLowerCase() ===
                name.trim().toLowerCase()
    );

    if (!matchingCake) {
        throw createServiceError("Cake not found", 404);
    }

    return getCakeById(matchingCake.id);
}

module.exports = {
    getCakeById,
    getCakeByName
};
