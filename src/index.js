require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

// Handle Uncaught Exceptions
process.on('uncaughtException', (err) => {
    console.error('Unhandled Exception. Program exiting. Error:', err.name, err.message);
    process.exit(1);
});

// Connect to Database
connectDB();

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log(`
    --------------------------------------------------
    🚀 Server running in ${process.env.NODE_ENV} mode 
    📡 Port: ${PORT}
    🏠 Health Check: http://localhost:${PORT}/health
    --------------------------------------------------
    `);
});

// Handle Unhandled Promise Rejections
process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection. Server shutting down. Error:', err.name, err.message);
    server.close(() => {
        process.exit(1);
    });
});
