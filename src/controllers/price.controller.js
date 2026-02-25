const prisma = require('../lib/prisma');

/* ---------------- ADD PRICE ---------------- */
exports.addPrice = async (req, res) => {
    try {
        if (!req.body.vehicleModelId) {
            return res.status(400).json({ error: "vehicleModelId is required to attach pricing" });
        }

        // Clean undefined values from the payload
        const cleanData = Object.fromEntries(
            Object.entries(req.body).filter(([_, v]) => v !== undefined)
        );

        const newPrice = await prisma.modelPrice.create({
            data: cleanData
        });

        return res.status(201).json({
            message: "Pricing added successfully",
            price: newPrice
        });
    } catch (err) {
        if (err.code === 'P2002') { // Unique constraint failed on vehicleModelId
            return res.status(400).json({ error: "Pricing already exists for this vehicle model. Use PUT to update." });
        }
        if (err.code === 'P2003') { // Foreign key constraint failed
            return res.status(404).json({ error: "Vehicle Model not found" });
        }
        console.error("ADD PRICE ERROR 👉", err);
        return res.status(500).json({
            message: "Error adding pricing",
            error: err.message
        });
    }
};

/* ---------------- GET ALL PRICES ---------------- */
exports.getAllPrices = async (req, res) => {
    try {
        const prices = await prisma.modelPrice.findMany({
            include: {
                vehicleModel: {
                    select: {
                        modelName: true,
                        brand: { select: { name: true } }
                    }
                }
            }
        });

        const formattedPrices = prices.map(p => {
            const { vehicleModel, ...rest } = p;
            return {
                id: p.id,
                brandName: vehicleModel?.brand?.name || null,
                modelName: vehicleModel?.modelName || null,
                dayPricing: p.wdPerDayPrice,
                weeklyPricing: p.weekPerWeekPrice,
                discount: p.weekDiscount,
                ...rest
            };
        });

        return res.json(formattedPrices);
    } catch (err) {
        console.error("GET ERR 👉", err);
        return res.status(500).json({ error: "Failed to fetch pricing records" });
    }
};

/* ---------------- GET PRICE BY MODEL ID ---------------- */
exports.getPriceByModelId = async (req, res) => {
    try {
        const { modelId } = req.params;
        const price = await prisma.modelPrice.findUnique({
            where: { vehicleModelId: modelId },
            include: {
                vehicleModel: {
                    select: {
                        modelName: true,
                        brand: { select: { name: true } }
                    }
                }
            }
        });

        if (!price) {
            return res.status(404).json({ error: "Pricing not found for this model" });
        }

        const { vehicleModel, ...rest } = price;
        const formattedPrice = {
            id: price.id,
            brandName: vehicleModel?.brand?.name || null,
            modelName: vehicleModel?.modelName || null,
            dayPricing: price.wdPerDayPrice,
            weeklyPricing: price.weekPerWeekPrice,
            discount: price.weekDiscount,
            ...rest
        };

        return res.json(formattedPrice);
    } catch (err) {
        console.error("GET ERR 👉", err);
        return res.status(500).json({ error: "Failed to fetch pricing record" });
    }
};

/* ---------------- GET PRICE BY ID ---------------- */
exports.getPriceById = async (req, res) => {
    try {
        const { id } = req.params;
        const price = await prisma.modelPrice.findUnique({
            where: { id }
        });

        if (!price) {
            return res.status(404).json({ error: "Pricing record not found" });
        }
        return res.json(price);
    } catch (err) {
        console.error("GET ERR 👉", err);
        return res.status(500).json({ error: "Failed to fetch pricing record" });
    }
};


/* ---------------- UPDATE PRICE ---------------- */
exports.updatePrice = async (req, res) => {
    try {
        const { id } = req.params;

        // Clean undefined values from the payload
        const cleanData = Object.fromEntries(
            Object.entries(req.body).filter(([_, v]) => v !== undefined)
        );
        delete cleanData.id; // Prevent updating the ID

        const updated = await prisma.modelPrice.update({
            where: { id },
            data: cleanData
        });

        return res.json({
            message: "Pricing updated successfully",
            price: updated
        });
    } catch (err) {
        if (err.code === 'P2025') {
            return res.status(404).json({ error: 'Pricing record not found' });
        }
        console.error("UPDATE ERROR 👉", err);
        return res.status(400).json({
            message: "Update failed",
            error: err.message
        });
    }
};

/* ---------------- DELETE PRICE ---------------- */
exports.deletePrice = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.modelPrice.delete({
            where: { id }
        });
        return res.json({ message: "Pricing deleted successfully" });
    } catch (err) {
        if (err.code === 'P2025') {
            return res.status(404).json({ error: 'Pricing record not found' });
        }
        console.error("DELETE ERROR 👉", err);
        return res.status(500).json({ error: "Failed to delete pricing" });
    }
};
