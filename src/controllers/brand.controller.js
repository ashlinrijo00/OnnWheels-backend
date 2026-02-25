const prisma = require('../lib/prisma');

/* ---------------- CREATE BRAND ---------------- */
exports.createBrand = async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) {
            return res.status(400).json({ error: "Brand name is required" });
        }

        const newBrand = await prisma.brand.create({
            data: { name }
        });

        res.status(201).json({ message: 'Brand created successfully', brand: newBrand });
    } catch (error) {
        if (error.code === 'P2002') {
            return res.status(400).json({ error: "Brand with this name already exists" });
        }
        console.error('Error creating brand:', error);
        res.status(500).json({ error: 'Failed to create brand' });
    }
};

/* ---------------- GET ALL BRANDS ---------------- */
exports.getAllBrands = async (req, res) => {
    try {
        const brands = await prisma.brand.findMany();
        res.status(200).json(brands);
    } catch (error) {
        console.error('Error fetching brands:', error);
        res.status(500).json({ error: 'Failed to fetch brands' });
    }
};

/* ---------------- GET BRAND BY ID ---------------- */
exports.getBrandById = async (req, res) => {
    try {
        const { id } = req.params;
        const brand = await prisma.brand.findUnique({
            where: { id }
        });

        if (!brand) return res.status(404).json({ error: 'Brand not found' });
        res.status(200).json(brand);
    } catch (error) {
        console.error('Error fetching brand:', error);
        res.status(500).json({ error: 'Failed to fetch brand' });
    }
};

/* ---------------- UPDATE BRAND ---------------- */
exports.updateBrand = async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;

        const updatedBrand = await prisma.brand.update({
            where: { id },
            data: { name }
        });

        res.status(200).json({ message: 'Brand updated successfully', brand: updatedBrand });
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'Brand not found' });
        }
        if (error.code === 'P2002') {
            return res.status(400).json({ error: "Brand with this name already exists" });
        }
        console.error('Error updating brand:', error);
        res.status(500).json({ error: 'Failed to update brand' });
    }
};

/* ---------------- DELETE BRAND ---------------- */
exports.deleteBrand = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.brand.delete({
            where: { id }
        });
        res.status(200).json({ message: 'Brand deleted successfully' });
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'Brand not found' });
        }
        console.error('Error deleting brand:', error);
        res.status(500).json({ error: 'Failed to delete brand' });
    }
};
