const express = require('express');
const {
  getTrendingDestinations,
  addTrendingDestination,
  updateTrendingDestination,
  deleteTrendingDestination
} = require('../controllers/trendingDestinationsController');
const { protect, authorize } = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimit');

const router = express.Router();

// Route to get all trending destinations
router.get('/', getTrendingDestinations);

// Route to add a new trending destination
router.post('/', apiLimiter, protect, authorize('admin'), addTrendingDestination);

// Route to update an existing trending destination
router.put('/:id', apiLimiter, protect, authorize('admin'), updateTrendingDestination);

// Route to delete a trending destination
router.delete('/:id', apiLimiter, protect, authorize('admin'), deleteTrendingDestination);

module.exports = router;
