const Report = require('../models/Report');
const geminiService = require('../services/gemini.service');
const { extractText } = require('../utils/fileParser');
const path = require('path');

/**
 * @desc    Analyze text for AI detection and humanize it
 * @route   POST /api/v1/content/analyze
 * @access  Private
 */
exports.analyzeContent = async (req, res, next) => {
    try {
        if (!req.body) {
            return res.status(400).json({
                success: false,
                message: 'No request body received',
            });
        }

        let textContent = req.body.text;
        let filename = null;
        const isAssignment = req.body.isAssignment === 'true' || req.body.isAssignment === true;

        // Handle File Upload
        if (req.file) {
            const buffer = req.file.buffer;
            const extension = path.extname(req.file.originalname);
            filename = req.file.originalname;
            
            try {
                textContent = await extractText(buffer, extension);
            } catch (parseErr) {
                return res.status(400).json({
                    success: false,
                    message: `File parsing failed: ${parseErr.message}`,
                });
            }
        }

        if (!textContent || textContent.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide text or a valid file for analysis',
            });
        }

        // Call Gemini Service
        const options = req.body.options ? JSON.parse(req.body.options) : {};
        console.log(`Saving Report: User=${req.user.id}, isAssignment=${isAssignment}, textLength=${textContent.length}`);

        const result = await geminiService.analyzeContent(textContent, options);

        // Save to Database (History/Submission)
        const report = await Report.create({
            user: req.user.id,
            originalText: textContent,
            filename: filename,
            isAssignment,
            humanizedResult: result.humanizedResult,
            aiScore: result.aiScore,
            verdict: result.verdict,
            meta: {
                confidence: result.meta?.confidence,
                readabilityRating: result.meta?.readabilityRating
            }
        });

        console.log("Report Created Successfully:", report._id);

        res.status(200).json({
            success: true,
            data: report,
        });
    } catch (err) {
        console.error("Analysis Error Details:", err);
        res.status(500).json({
            success: false,
            message: err.message || 'Server error during content analysis',
        });
    }
};

/**
 * @desc    Get user's analysis history
 * @route   GET /api/v1/content/history
 * @access  Private
 */
exports.getHistory = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const startIndex = (page - 1) * limit;

        const reports = await Report.find({ user: req.user.id })
            .sort('-createdAt')
            .skip(startIndex)
            .limit(limit);

        const total = await Report.countDocuments({ user: req.user.id });

        res.status(200).json({
            success: true,
            count: reports.length,
            pagination: {
                current: page,
                total: Math.ceil(total / limit),
                totalResults: total,
            },
            data: reports,
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: 'Server error fetching history',
        });
    }
};

/**
 * @desc    Get ALL reports (For Teachers)
 * @route   GET /api/v1/content/all
 * @access  Private (Teacher only)
 */
exports.getAllReports = async (req, res, next) => {
    try {
        // Simple role check (could also be done in middleware)
        if (req.user.role !== 'teacher') {
            return res.status(403).json({
                success: false,
                message: 'Access denied: Teacher role required',
            });
        }

        const reports = await Report.find()
            .populate('user', 'name email')
            .sort('-createdAt');
            
        console.log(`Teacher Dashboard: Found ${reports.length} total reports`);

        res.status(200).json({
            success: true,
            count: reports.length,
            data: reports,
        });
    } catch (err) {
        console.error("Fetch All Error:", err);
        res.status(500).json({
            success: false,
            message: 'Server error fetching all records',
        });
    }
};

/**
 * @desc    Get single report
 * @route   GET /api/v1/content/:id
 * @access  Private
 */
exports.getReport = async (req, res, next) => {
    try {
        const report = await Report.findById(req.params.id).populate('user', 'name email');

        if (!report) {
            return res.status(404).json({
                success: false,
                message: 'Report not found',
            });
        }

        // Students can only see their own reports
        if (req.user.role === 'student' && report.user._id.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this report',
            });
        }

        res.status(200).json({
            success: true,
            data: report,
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: 'Server error fetching report',
        });
    }
};

/**
 * @desc    Update report (Toggle assignment status)
 * @route   PUT /api/v1/content/:id
 * @access  Private
 */
exports.updateReport = async (req, res, next) => {
    try {
        let report = await Report.findById(req.params.id);

        if (!report) {
            return res.status(404).json({
                success: false,
                message: 'Report not found',
            });
        }

        // Only owners or teachers can update
        if (req.user.role === 'student' && report.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this report',
            });
        }

        // Update fields (only certain fields allowed)
        const fieldsToUpdate = {};
        if (req.body.isAssignment !== undefined) fieldsToUpdate.isAssignment = req.body.isAssignment;
        if (req.body.notes !== undefined) fieldsToUpdate.notes = req.body.notes;
        if (req.body.filename !== undefined) fieldsToUpdate.filename = req.body.filename;
        if (req.body.originalText !== undefined) fieldsToUpdate.originalText = req.body.originalText;
        if (req.body.humanizedResult !== undefined) fieldsToUpdate.humanizedResult = req.body.humanizedResult;

        report = await Report.findByIdAndUpdate(req.params.id, fieldsToUpdate, {
            new: true,
            runValidators: true,
        });

        res.status(200).json({
            success: true,
            data: report,
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: 'Server error updating report',
        });
    }
};

/**
 * @desc    Delete report
 * @route   DELETE /api/v1/content/:id
 * @access  Private
 */
exports.deleteReport = async (req, res, next) => {
    try {
        const report = await Report.findById(req.params.id);

        if (!report) {
            return res.status(404).json({
                success: false,
                message: 'Report not found',
            });
        }

        // Only owners or teachers can delete
        if (req.user.role === 'student' && report.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this report',
            });
        }

        await report.deleteOne();

        res.status(200).json({
            success: true,
            data: {},
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: 'Server error deleting report',
        });
    }
};
