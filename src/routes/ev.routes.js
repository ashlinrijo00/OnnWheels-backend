const express = require('express');
const router = express.Router();
const evController = require('../controllers/ev.controller');

// Create a new EV
router.post('/', evController.createEV);

// Get all EVs
router.get('/', evController.getAllEVs);

// Get EV by ID
router.get('/:id', evController.getEVById);

// Update EV by ID
router.put('/:id', evController.updateEV);

// Delete EV by ID
router.delete('/:id', evController.deleteEV);

module.exports = router;
