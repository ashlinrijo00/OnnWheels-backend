const prisma = require("../lib/prisma");
const fs = require("fs");

/* ---------------- GET ALL PRODUCTS ---------------- */
exports.getAllProducts = async (req, res) => {
    try {
        const products = await prisma.product.findMany({
            orderBy: { id: "desc" }
        });

        return res.json(products);
    } catch (err) {
        console.error("FETCH ERROR 👉", err);
        return res.status(500).json({
            message: "Failed to fetch products",
            error: err.message
        });
    }
};

/* ---------------- ADD PRODUCT ---------------- */
exports.addProduct = async (req, res) => {
    try {
        const { name, category, quantity, price, description } = req.body;

        const product = await prisma.product.create({
            data: {
                name,
                category,
                quantity: Number(quantity),
                price: Number(price),
                description,
                image: req.file ? req.file.filename : null
            }
        });

        return res.status(201).json({
            message: "Product added successfully",
            product
        });
    } catch (err) {
        console.error("ADD ERROR 👉", err);
        return res.status(500).json({
            message: "Error adding product",
            error: err.message
        });
    }
};

/* ---------------- DELETE PRODUCT ---------------- */
exports.deleteProduct = async (req, res) => {
    try {
        const id = Number(req.params.id);

        const existing = await prisma.product.findUnique({
            where: { id }
        });

        if (!existing) {
            return res.status(404).json({ message: "Product not found" });
        }

        if (existing.image) {
            const path = "uploads/" + existing.image;
            if (fs.existsSync(path)) {
                fs.unlinkSync(path);
            }
        }

        await prisma.product.delete({
            where: { id }
        });

        return res.json({
            message: "Product deleted successfully"
        });
    } catch (err) {
        console.error("DELETE ERROR 👉", err);
        return res.status(400).json({
            message: "Delete failed",
            error: err.message
        });
    }
};

/* ---------------- UPDATE PRODUCT ---------------- */
exports.updateProduct = async (req, res) => {
    try {
        const id = Number(req.params.id);
        let { name, category, quantity, price, description, image } = req.body;

        const updated = await prisma.product.update({
            where: { id },
            data: {
                name,
                category,
                quantity: parseInt(quantity),
                price: typeof price === "string" ? parseInt(price.replace(/[^0-9]/g, "")) : Number(price),
                description,
                image: req.file ? req.file.filename : (image || null)
            }
        });

        return res.json({
            message: "Product updated successfully",
            product: updated
        });
    } catch (err) {
        // Check for Prisma "Record to update not found" error
        if (err.code === 'P2025') {
            return res.status(404).json({ error: 'Product not found' });
        }
        console.error("UPDATE ERROR 👉", err);
        return res.status(400).json({
            message: "Update failed",
            error: err.message
        });
    }
};
