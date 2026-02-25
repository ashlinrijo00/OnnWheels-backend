const express = require('express');
const router = express.Router();
const priceController = require('../controllers/price.controller');

// Add Prices for a Model
router.post('/', priceController.addPrice);

// Get All Prices
router.get('/', priceController.getAllPrices);

// Get Prices by Model ID
router.get('/model/:modelId', priceController.getPriceByModelId);

// Get Price by ID
router.get('/:id', priceController.getPriceById);

// Update Price by ID
router.put('/:id', priceController.updatePrice);

// Delete Price by ID
router.delete('/:id', priceController.deletePrice);

module.exports = router;
