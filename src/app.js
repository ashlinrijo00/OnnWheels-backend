require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const adminRoutes = require('./routes/admin.routes');
const evRoutes = require('./routes/ev.routes');
const productRoutes = require('./routes/product.routes');
const modelRoutes = require('./routes/model.routes');
const cityRoutes = require('./routes/city.routes');
const placeRoutes = require('./routes/place.routes');
const priceRoutes = require('./routes/price.routes');
const brandRoutes = require('./routes/brand.routes');

const app = express();

/* -------- GLOBAL MIDDLEWARE -------- */
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

/* -------- ROUTES -------- */
app.get('/', (req, res) => res.json({ message: 'Welcome to the OnnWheels Backend API' }));
app.get('/health', (req, res) => res.json({ ok: true }));

app.use('/admin', adminRoutes);
app.use('/api/ev', evRoutes);
app.use('/api/products', productRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/models', modelRoutes);
app.use('/api/prices', priceRoutes);
app.use('/api/cities', cityRoutes);
app.use('/api/places', placeRoutes);

/* -------- STATIC FILES -------- */
app.use("/uploads", express.static("uploads"));

module.exports = app;
