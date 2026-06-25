const pdf = require('pdf-parse');
const mammoth = require('mammoth');

/**
 * Extracts text from a buffer based on the file extension
 * @param {Buffer} buffer - The file buffer
 * @param {string} extension - The file extension (e.g., '.pdf', '.docx', '.txt')
 * @returns {Promise<string>} - The extracted text
 */
const extractText = async (buffer, extension) => {
    switch (extension.toLowerCase()) {
        case '.pdf':
            const pdfData = await pdf(buffer);
            return pdfData.text;
        
        case '.docx':
            const docxData = await mammoth.extractRawText({ buffer });
            return docxData.value;
        
        case '.txt':
            return buffer.toString('utf8');
        
        default:
            throw new Error(`Unsupported file extension: ${extension}`);
    }
};

module.exports = { extractText };
