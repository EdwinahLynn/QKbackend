const express = require('express');
const router = express.Router();
const { sendOfferLetter } = require('../controllers/offerLetterController');
const { protect } = require('../middleware/authMiddleware');

router.post('/:id/send-offer-letter', protect, sendOfferLetter);

module.exports = router;
