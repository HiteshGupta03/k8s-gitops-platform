const pool = require("../config/database");

// =====================================
// GET ALL CATEGORIES
// =====================================

async function getAllCategories() {
    const [categories] = await pool.execute(
        `SELECT id, name, slug, description
         FROM categories
         WHERE is_active = TRUE
         ORDER BY name ASC`
    );

    return categories;
}

// =====================================
// GET ALL AVAILABLE CAKES
// =====================================

async function getAllCakes(filters = {}) {
    const conditions = [
        "c.is_available = TRUE",
        "cat.is_active = TRUE"
    ];

    const params = [];

    if (filters.category) {
        conditions.push("(cat.slug = ? OR cat.name = ?)");
        params.push(filters.category, filters.category);
    }

    if (filters.search) {
        conditions.push(
            "(c.name LIKE ? OR c.description LIKE ?)"
        );

        const searchTerm = `%${filters.search}%`;
        params.push(searchTerm, searchTerm);
    }

    const sql = `
        SELECT
            c.id,
            c.name,
            cat.name AS category,
            c.base_price AS price,
            c.description,
            c.image,
            c.is_available,

            (
                SELECT cv.price
                FROM cake_variants cv
                WHERE cv.cake_id = c.id
                  AND cv.weight_grams = 250
                  AND cv.is_available = TRUE
                LIMIT 1
            ) AS price_250g,

            (
                SELECT cv.price
                FROM cake_variants cv
                WHERE cv.cake_id = c.id
                  AND cv.weight_grams = 1000
                  AND cv.is_available = TRUE
                LIMIT 1
            ) AS price_1kg

        FROM cakes c

        INNER JOIN categories cat
            ON c.category_id = cat.id

        WHERE ${conditions.join(" AND ")}

        ORDER BY c.created_at DESC
    `;

    const [cakes] = await pool.execute(sql, params);

    return cakes;
}

// =====================================
// GET CAKE BY ID
// =====================================

async function getCakeById(cakeId) {
    const [cakes] = await pool.execute(
        `SELECT
            c.id,
            c.name,
            cat.name AS category,
            c.base_price AS price,
            c.description,
            c.image,
            c.is_available,

            (
                SELECT cv.price
                FROM cake_variants cv
                WHERE cv.cake_id = c.id
                  AND cv.weight_grams = 250
                  AND cv.is_available = TRUE
                LIMIT 1
            ) AS price_250g,

            (
                SELECT cv.price
                FROM cake_variants cv
                WHERE cv.cake_id = c.id
                  AND cv.weight_grams = 1000
                  AND cv.is_available = TRUE
                LIMIT 1
            ) AS price_1kg

        FROM cakes c

        INNER JOIN categories cat
            ON c.category_id = cat.id

        WHERE c.id = ?
          AND c.is_available = TRUE
          AND cat.is_active = TRUE

        LIMIT 1`,
        [cakeId]
    );

    if (cakes.length === 0) {
        return null;
    }

    const cake = cakes[0];

    const [variants] = await pool.execute(
        `SELECT id, weight_grams, price
         FROM cake_variants
         WHERE cake_id = ?
           AND is_available = TRUE
         ORDER BY weight_grams ASC`,
        [cakeId]
    );

    cake.variants = variants;

    return cake;
}

module.exports = {
    getAllCategories,
    getAllCakes,
    getCakeById
};