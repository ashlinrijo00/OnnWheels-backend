const prisma = require('../lib/prisma');

exports.createEV = async (req, res) => {
    try {
        const { name, description, registration, engineNumber, chasisNumber, gps, kmsDriven, insurance, rc, permitNumber, category, city, hub, } = req.body;

        // Basic validation
        if (!name || !registration || !chasisNumber) {
            return res.status(400).json({ error: 'Name, registration, and chasisNumber are required.' });
        }

        const newEV = await prisma.eV.create({
            data: {
                name,
                description,
                registration,
                engineNumber,
                chasisNumber,
                gps,
                kmsDriven: kmsDriven ? parseFloat(kmsDriven) : 0.0,
                insurance,
                rc,
                permitNumber,
                category,
                city,
                hub,
            }
        });

        res.status(201).json({ message: 'EV created successfully', ev: newEV });
    } catch (error) {
        console.error('Error creating EV:', error);
        res.status(500).json({ error: 'Failed to create EV' });
    }
};

exports.getAllEVs = async (req, res) => {
    try {
        const evs = await prisma.eV.findMany();
        res.status(200).json(evs);
    } catch (error) {
        console.error('Error fetching EVs:', error);
        res.status(500).json({ error: 'Failed to fetch EVs' });
    }
};

exports.getEVById = async (req, res) => {
    try {
        const { id } = req.params;
        const ev = await prisma.eV.findUnique({
            where: { id }
        });

        if (!ev) {
            return res.status(404).json({ error: 'EV not found' });
        }

        res.status(200).json(ev);
    } catch (error) {
        console.error('Error fetching EV:', error);
        res.status(500).json({ error: 'Failed to fetch EV' });
    }
};

exports.updateEV = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        if (updateData.kmsDriven !== undefined) {
            updateData.kmsDriven = parseFloat(updateData.kmsDriven);
        }

        const updatedEV = await prisma.eV.update({
            where: { id },
            data: updateData
        });

        res.status(200).json({ message: 'EV updated successfully', ev: updatedEV });
    } catch (error) {
        // Check for Prisma "Record to update not found" error
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'EV not found' });
        }
        console.error('Error updating EV:', error);
        res.status(500).json({ error: 'Failed to update EV' });
    }
};

exports.deleteEV = async (req, res) => {
    try {
        const { id } = req.params;

        await prisma.eV.delete({
            where: { id }
        });

        res.status(200).json({ message: 'EV deleted successfully' });
    } catch (error) {
        // Check for Prisma "Record to delete does not exist" error
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'EV not found' });
        }
        console.error('Error deleting EV:', error);
        res.status(500).json({ error: 'Failed to delete EV' });
    }
};