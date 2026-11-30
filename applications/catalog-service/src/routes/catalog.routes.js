const express = require("express");

const catalogController =
    require("../controllers/catalog.controller");

const router = express.Router();

router.get("/categories", catalogController.getCategories);

router.get("/cakes", catalogController.getCakes);

router.get("/cakes/:id", catalogController.getCakeById);

module.exports = router;