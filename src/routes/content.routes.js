const express = require('express');
const multer = require('multer'); //file middleware: for file uploads
const { 
    analyzeContent, 
    getHistory, 
    getAllReports,
    getReport,
    updateReport,
    deleteReport
} = require('../controllers/content.controller');
const { protect } = require('../middleware/auth');

// Multer configuration for memory storage
const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: { fileSize: 2 * 1024 * 1024 } // 2MB limit
});

const router = express.Router();

// Apply protection to all routes below
router.use(protect);

/**
 * @route   POST /api/v1/content/analyze
 * @desc    Analyze text for AI detection and humanize (supports file upload)
 * @access  Private
 */
router.post('/analyze', upload.single('file'), analyzeContent);

/**
 * @route   GET /api/v1/content/history
 * @desc    Get user's analysis history
 * @access  Private
 */
router.get('/history', getHistory);

/**
 * @route   GET /api/v1/content/all
 * @desc    Get all analysis history (Teacher only)
 * @access  Private
 */
router.get('/all', getAllReports);

/**
 * @route   GET /api/v1/content/:id
 * @desc    Get single report details
 * @access  Private
 */
router.get('/:id', getReport);

/**
 * @route   PUT /api/v1/content/:id
 * @desc    Update report status
 * @access  Private
 */
router.put('/:id', updateReport);

/**
 * @route   DELETE /api/v1/content/:id
 * @desc    Delete a report record
 * @access  Private
 */
router.delete('/:id', deleteReport);

module.exports = router;
