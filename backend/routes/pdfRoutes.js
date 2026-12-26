const express = require('express');
const { uploadPdf: uploadHandler } = require('../controllers/pdfController');
const { protect } = require('../middleware/authMiddleware');
const { uploadPdf } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.post('/upload', protect, uploadPdf.single('file'), uploadHandler);
router.get('/', protect, require('../controllers/pdfController').getMyPdfs);
router.get('/:id', protect, require('../controllers/pdfController').getPdfById);
router.delete('/:id', protect, require('../controllers/pdfController').deletePdf);

module.exports = router;
