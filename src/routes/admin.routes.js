const express = require("express");
const router = express.Router();
const adminController = require("../controllers/admin.controller");
const { requireAuth, adminOnly } = require("../middleware/auth");

// AUTH
router.post("/login", adminController.login);

// CUSTOMERS
router.post("/customers", requireAuth, adminOnly, adminController.createCustomer);
router.get("/customers", requireAuth, adminOnly, adminController.listCustomers);

module.exports = router;
