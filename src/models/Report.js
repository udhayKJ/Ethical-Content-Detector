const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true,
    },
    originalText: {
        type: String,
        required: [true, 'Please provide the original text to analyze'],
    },
    filename: {
        type: String,
    },
    isAssignment: {
        type: Boolean,
        default: false,
    },
    humanizedResult: {
        type: String,
    },
    aiScore: {
        type: Number,
        required: [true, 'Please provide the AI detection score'],
    },
    verdict: {
        type: String,
        required: [true, 'Please provide the analysis verdict'],
    },
    highlights: {
        type: [String],
        default: [],
    },
    meta: {
        confidence: Number,
        readabilityRating: String,
        engineVersion: {
            type: String,
            default: 'v1.0-gemini',
        }
    },
    notes: {
        type: String,
        default: '',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Report', ReportSchema);
