const express = require("express");
const router = express.Router();
const cityController = require("../controllers/city.controller");

/* -------- ROUTES -------- */
router.get("/", cityController.getAllCities);
router.get("/:id", cityController.getCityById);
router.post("/", cityController.addCity);
router.put("/:id", cityController.updateCity);
router.delete("/:id", cityController.deleteCity);

module.exports = router;
