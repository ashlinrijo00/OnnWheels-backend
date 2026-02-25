const prisma = require("../lib/prisma");

/* ---------------- GET ALL MODELS ---------------- */
exports.getAllModels = async (req, res) => {
    try {
        const models = await prisma.vehicleModel.findMany({
            include: {
                brand: { select: { name: true } }
            },
            orderBy: { createdAt: "desc" }
        });

        // Format payload to explicitly show id, modelName, and brandName
        const formattedModels = models.map(m => ({
            id: m.id,
            modelName: m.modelName,
            brandName: m.brand?.name || null,
            fuelType: m.fuelType,
            yearOfMaking: m.yearOfMaking,
            topSpeed: m.topSpeed,
            kerbWeight: m.kerbWeight,
            rangeKm: m.rangeKm,
            seats: m.seats,
            transmissionType: m.transmissionType,
            batteryCapacity: m.batteryCapacity,
            chargingOptions: m.chargingOptions,
            chargingCost: m.chargingCost
        }));

        return res.json(formattedModels);
    } catch (err) {
        console.error("FETCH ERROR 👉", err);
        return res.status(500).json({
            message: "Failed to fetch vehicle models",
            error: err.message
        });
    }
};

/* ---------------- GET MODEL BY ID ---------------- */
exports.getModelById = async (req, res) => {
    try {
        const { id } = req.params;
        const model = await prisma.vehicleModel.findUnique({
            where: { id },
            include: {
                brand: { select: { name: true } }
            }
        });

        if (!model) {
            return res.status(404).json({ message: "Vehicle model not found" });
        }

        const formattedModel = {
            id: model.id,
            modelName: model.modelName,
            brandName: model.brand?.name || null,
            fuelType: model.fuelType,
            yearOfMaking: model.yearOfMaking,
            topSpeed: model.topSpeed,
            kerbWeight: model.kerbWeight,
            rangeKm: model.rangeKm,
            seats: model.seats,
            transmissionType: model.transmissionType,
            batteryCapacity: model.batteryCapacity,
            chargingOptions: model.chargingOptions,
            chargingCost: model.chargingCost
        };

        return res.json(formattedModel);
    } catch (err) {
        console.error("FETCH ERROR 👉", err);
        return res.status(500).json({
            message: "Failed to fetch vehicle model",
            error: err.message
        });
    }
};

/* ---------------- ADD MODEL ---------------- */
exports.addModel = async (req, res) => {
    try {
        if (!req.body.modelName || !req.body.brandId) {
            return res.status(400).json({ error: "modelName and brandId are required" });
        }

        // Only pluck fields that belong to VehicleModel
        const {
             brandId, modelName, fuelType, yearOfMaking,
            topSpeed, kerbWeight, rangeKm, seats, transmissionType,
            batteryCapacity, chargingOptions, chargingCost
        } = req.body;

        const rawData = {
             brandId, modelName, fuelType, yearOfMaking,
            topSpeed, kerbWeight, rangeKm, seats, transmissionType,
            batteryCapacity, chargingOptions, chargingCost
        };

        // Clean undefined values from the payload
        const cleanData = Object.fromEntries(
            Object.entries(rawData).filter(([_, v]) => v !== undefined)
        );

        const newModel = await prisma.vehicleModel.create({
            data: cleanData
        });

        return res.status(201).json({
            message: "Vehicle model added successfully",
            model: newModel
        });
    } catch (err) {
        console.error("ADD ERROR 👉", err);
        return res.status(500).json({
            message: "Error adding vehicle model",
            error: err.message
        });
    }
};

/* ---------------- UPDATE MODEL ---------------- */
exports.updateModel = async (req, res) => {
    try {
        const { id } = req.params;

        // Only pluck fields that belong to VehicleModel
        const {
             brandId, modelName, fuelType, yearOfMaking,
            topSpeed, kerbWeight, rangeKm, seats, transmissionType,
            batteryCapacity, chargingOptions, chargingCost
        } = req.body;

        const rawData = {
             brandId, modelName, fuelType, yearOfMaking,
            topSpeed, kerbWeight, rangeKm, seats, transmissionType,
            batteryCapacity, chargingOptions, chargingCost
        };

        // Clean undefined values from the payload
        const cleanData = Object.fromEntries(
            Object.entries(rawData).filter(([_, v]) => v !== undefined)
        );

        const updated = await prisma.vehicleModel.update({
            where: { id },
            data: cleanData
        });

        return res.json({
            message: "Vehicle model updated successfully",
            model: updated
        });
    } catch (err) {
        if (err.code === 'P2025') {
            return res.status(404).json({ error: 'Vehicle model not found' });
        }
        console.error("UPDATE ERROR 👉", err);
        return res.status(400).json({
            message: "Update failed",
            error: err.message
        });
    }
};

/* ---------------- DELETE MODEL ---------------- */
exports.deleteModel = async (req, res) => {
    try {
        const { id } = req.params;

        await prisma.vehicleModel.delete({
            where: { id }
        });

        return res.json({
            message: "Vehicle model deleted successfully"
        });
    } catch (err) {
        if (err.code === 'P2025') {
            return res.status(404).json({ error: 'Vehicle model not found' });
        }
        console.error("DELETE ERROR 👉", err);
        return res.status(400).json({
            message: "Delete failed",
            error: err.message
        });
    }
};
