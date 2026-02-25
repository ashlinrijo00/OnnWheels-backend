const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");
const productController = require("../controllers/product.controller");

/* -------- MULTER SETUP -------- */
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        if (!fs.existsSync("uploads")) {
            fs.mkdirSync("uploads");
        }
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage });

/* -------- ROUTES -------- */
router.get("/view_products", productController.getAllProducts);
router.post("/add", upload.single("image"), productController.addProduct);
router.delete("/:id", productController.deleteProduct);
router.put("/:id", upload.single("image"), productController.updateProduct);

module.exports = router;
