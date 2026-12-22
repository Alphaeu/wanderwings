const express = require('express');
const { createFlight, getFlights, getFlight, updateFlight, deleteFlight } = require('../controllers/flightController');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

router.post('/', protect, authorize('admin'), createFlight);
router.get('/', getFlights);
router.get('/:id', getFlight);
router.put('/:id', protect, authorize('admin'), updateFlight);
router.delete('/:id', protect, authorize('admin'), deleteFlight);

module.exports = router;
