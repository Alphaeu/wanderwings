const express = require('express');
const {
  processStripePayment,
  processPaypalPayment,
  processMpesaPayment,
} = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const { apiLimiter, paymentLimiter } = require('../middleware/rateLimit');
const router = express.Router();
router.use(apiLimiter);

router.post('/stripe', paymentLimiter, protect, processStripePayment);
router.post('/paypal', paymentLimiter, protect, processPaypalPayment);
router.post('/mpesa', paymentLimiter, protect, processMpesaPayment);

module.exports = router;
