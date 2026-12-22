const express = require('express');
const {
  processStripePayment,
  processPaypalPayment,
  processMpesaPayment,
} = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.post('/stripe', protect, processStripePayment);
router.post('/paypal', protect, processPaypalPayment);
router.post('/mpesa', protect, processMpesaPayment);

module.exports = router;
