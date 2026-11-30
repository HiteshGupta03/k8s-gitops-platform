const catalogService = require("../services/catalog.service");

// GET /api/categories
async function getCategories(req, res, next) {
    try {
        const categories =
            await catalogService.getAllCategories();

        res.status(200).json(categories);
    } catch (error) {
        next(error);
    }
}

// GET /api/cakes
async function getCakes(req, res, next) {
    try {
        const { category, search } = req.query;

        const cakes = await catalogService.getAllCakes({
            category,
            search
        });

        res.status(200).json(cakes);
    } catch (error) {
        next(error);
    }
}

// GET /api/cakes/:id
async function getCakeById(req, res, next) {
    try {
        const cakeId = Number(req.params.id);

        if (!Number.isSafeInteger(cakeId) || cakeId <= 0) {
            return res.status(400).json({
                message: "Invalid cake ID"
            });
        }

        const cake = await catalogService.getCakeById(cakeId);

        if (!cake) {
            return res.status(404).json({
                message: "Cake not found"
            });
        }

        res.status(200).json(cake);
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getCategories,
    getCakes,
    getCakeById
};