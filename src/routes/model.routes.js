const express = require("express");
const router = express.Router();
const modelController = require("../controllers/model.controller");

/* -------- ROUTES -------- */
router.get("/", modelController.getAllModels);
router.get("/:id", modelController.getModelById);
router.post("/", modelController.addModel);
router.put("/:id", modelController.updateModel);
router.delete("/:id", modelController.deleteModel);

module.exports = router;
