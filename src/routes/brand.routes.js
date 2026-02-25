const express = require('express');
const router = express.Router();
const brandController = require('../controllers/brand.controller');

// Create a new Brand
router.post('/', brandController.createBrand);

// Get all Brands
router.get('/', brandController.getAllBrands);

// Get Brand by ID
router.get('/:id', brandController.getBrandById);

// Update Brand by ID
router.put('/:id', brandController.updateBrand);

// Delete Brand by ID
router.delete('/:id', brandController.deleteBrand);

module.exports = router;
