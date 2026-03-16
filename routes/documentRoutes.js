const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { previewDocument, sendDocuments } = require('../controllers/documentController');

router.post('/preview', protect, previewDocument);
router.post('/send', protect, sendDocuments);

module.exports = router;
