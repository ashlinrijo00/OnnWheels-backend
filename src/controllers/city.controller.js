const prisma = require("../lib/prisma");

/* ---------------- GET ALL CITIES ---------------- */
exports.getAllCities = async (req, res) => {
    try {
        const cities = await prisma.city.findMany({
            orderBy: { createdAt: "desc" }
        });
        return res.json(cities);
    } catch (err) {
        console.error("FETCH ERROR 👉", err);
        return res.status(500).json({
            message: "Failed to fetch cities",
            error: err.message
        });
    }
};

/* ---------------- GET CITY BY ID ---------------- */
exports.getCityById = async (req, res) => {
    try {
        const { id } = req.params;
        const city = await prisma.city.findUnique({
            where: { id }
        });

        if (!city) {
            return res.status(404).json({ message: "City not found" });
        }

        return res.json(city);
    } catch (err) {
        console.error("FETCH ERROR 👉", err);
        return res.status(500).json({
            message: "Failed to fetch city",
            error: err.message
        });
    }
};

/* ---------------- ADD CITY ---------------- */
exports.addCity = async (req, res) => {
    try {
        const { name, state } = req.body;

        if (!name) {
            return res.status(400).json({ error: "Name is required" });
        }

        const newCity = await prisma.city.create({
            data: {
                name,
                state
            }
        });

        return res.status(201).json({
            message: "City added successfully",
            city: newCity
        });
    } catch (err) {
        console.error("ADD ERROR 👉", err);
        return res.status(500).json({
            message: "Error adding city",
            error: err.message
        });
    }
};

/* ---------------- UPDATE CITY ---------------- */
exports.updateCity = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, state } = req.body;

        const updated = await prisma.city.update({
            where: { id },
            data: {
                name,
                state
            }
        });

        return res.json({
            message: "City updated successfully",
            city: updated
        });
    } catch (err) {
        if (err.code === 'P2025') {
            return res.status(404).json({ error: 'City not found' });
        }
        console.error("UPDATE ERROR 👉", err);
        return res.status(400).json({
            message: "Update failed",
            error: err.message
        });
    }
};

/* ---------------- DELETE CITY ---------------- */
exports.deleteCity = async (req, res) => {
    try {
        const { id } = req.params;

        await prisma.city.delete({
            where: { id }
        });

        return res.json({
            message: "City deleted successfully"
        });
    } catch (err) {
        if (err.code === 'P2025') {
            return res.status(404).json({ error: 'City not found' });
        }
        console.error("DELETE ERROR 👉", err);
        return res.status(400).json({
            message: "Delete failed",
            error: err.message
        });
    }
};
