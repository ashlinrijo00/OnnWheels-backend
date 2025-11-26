const express = require("express");
const router = express.Router();
const multer = require('multer');
const adminController = require("../controllers/admin.controller");
const { requireAuth, adminOnly } = require("../middleware/auth");

// configure storage (disk storage — adjust path/strategy as needed)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // ensure folder exists (next step)
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random()*1e9);
    cb(null, unique + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// AUTH
router.post("/login", adminController.login);

// CUSTOMERS: accept profileImage + documentImage if present
router.post(
  "/customers",
  requireAuth,
  adminOnly,
  upload.fields([{ name: 'profileImage', maxCount: 1 }, { name: 'documentImage', maxCount: 1 }]),
  adminController.createCustomer
);

router.get("/customers", requireAuth, adminOnly, adminController.listCustomers);

// New endpoints
router.patch("/customers/:id/suspend", requireAuth, adminOnly, adminController.suspendCustomer);
router.patch("/customers/:id/kyc", requireAuth, adminOnly, adminController.updateCustomerKYC);

module.exports = router;

