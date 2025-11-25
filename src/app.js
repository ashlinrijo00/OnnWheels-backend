require('dotenv').config();
const express = require('express');
const cors = require('cors');

const adminRoutes = require('./routes/admin.routes');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.json({ ok: true }));

app.use('/admin', adminRoutes);

module.exports = app;
