const express = require('express');
const cors = require('cors');
const helmet = require('helmet'); //secure HTTPs headers 
const morgan = require('morgan'); //handles login, API endpoints
const rateLimit = require('express-rate-limit');

// Import Auth Routes
const authRoutes = require('./routes/auth.routes');
// Import Content Routes
const contentRoutes = require('./routes/content.routes');

const app = express();

// --- SECURITY MIDDLEWARE ---
// Set security HTTP headers
app.use(helmet());

// Enable CORS
app.use(cors());

// Rate Limiting: 100 requests per 15 minutes for security
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);

// --- LOGGING & PARSING ---
// HTTP request logger
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Body parser
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// --- ROUTES ---
// Mount routers
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/content', contentRoutes);

// Basic health check route
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Ethical AI Backend is running' });
});

// --- GLOBAL ERROR HANDLING ---
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error',
    });
});

module.exports = app;
