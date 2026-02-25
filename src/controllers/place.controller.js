const prisma = require("../lib/prisma");

/* ---------------- GET ALL PLACES ---------------- */
exports.getAllPlaces = async (req, res) => {
    try {
        const places = await prisma.place.findMany({
            orderBy: { createdAt: "desc" }
        });
        return res.json(places);
    } catch (err) {
        console.error("FETCH ERROR 👉", err);
        return res.status(500).json({
            message: "Failed to fetch places",
            error: err.message
        });
    }
};

/* ---------------- GET PLACE BY ID ---------------- */
exports.getPlaceById = async (req, res) => {
    try {
        const { id } = req.params;
        const place = await prisma.place.findUnique({
            where: { id }
        });

        if (!place) {
            return res.status(404).json({ message: "Place not found" });
        }

        return res.json(place);
    } catch (err) {
        console.error("FETCH ERROR 👉", err);
        return res.status(500).json({
            message: "Failed to fetch place",
            error: err.message
        });
    }
};

/* ---------------- ADD PLACE ---------------- */
exports.addPlace = async (req, res) => {
    try {
        const { name, address, city } = req.body;

        if (!name) {
            return res.status(400).json({ error: "Name is required" });
        }

        const newPlace = await prisma.place.create({
            data: {
                name,
                address,
                city
            }
        });

        return res.status(201).json({
            message: "Place added successfully",
            place: newPlace
        });
    } catch (err) {
        console.error("ADD ERROR 👉", err);
        return res.status(500).json({
            message: "Error adding place",
            error: err.message
        });
    }
};

/* ---------------- UPDATE PLACE ---------------- */
exports.updatePlace = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, address, city } = req.body;

        const updated = await prisma.place.update({
            where: { id },
            data: {
                name,
                address,
                city
            }
        });

        return res.json({
            message: "Place updated successfully",
            place: updated
        });
    } catch (err) {
        if (err.code === 'P2025') {
            return res.status(404).json({ error: 'Place not found' });
        }
        console.error("UPDATE ERROR 👉", err);
        return res.status(400).json({
            message: "Update failed",
            error: err.message
        });
    }
};

/* ---------------- DELETE PLACE ---------------- */
exports.deletePlace = async (req, res) => {
    try {
        const { id } = req.params;

        await prisma.place.delete({
            where: { id }
        });

        return res.json({
            message: "Place deleted successfully"
        });
    } catch (err) {
        if (err.code === 'P2025') {
            return res.status(404).json({ error: 'Place not found' });
        }
        console.error("DELETE ERROR 👉", err);
        return res.status(400).json({
            message: "Delete failed",
            error: err.message
        });
    }
};
