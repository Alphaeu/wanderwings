const express = require('express');
const { createFlight, getFlights, getFlight, updateFlight, deleteFlight } = require('../controllers/flightController');
const { protect, authorize } = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimit');
const router = express.Router();

router.post('/', apiLimiter, protect, authorize('admin'), createFlight);
router.get('/', getFlights);
router.get('/:id', getFlight);
router.put('/:id', apiLimiter, protect, authorize('admin'), updateFlight);
router.delete('/:id', apiLimiter, protect, authorize('admin'), deleteFlight);

module.exports = router;
