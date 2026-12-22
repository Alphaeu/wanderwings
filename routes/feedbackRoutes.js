const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimit');

router.use(apiLimiter, protect);

// Import your feedback controller functions
const {
  submitFeedback,
  getFeedback,
  getFeedbackById,
  deleteFeedback,
  updateFeedback
} = require('../controllers/feedbackController');

// Route to submit feedback
router.post('/submit', async (req, res) => {
  try {
    const feedback = await submitFeedback({ ...req.body, userId: req.user._id });
    res.status(201).json(feedback);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Route to get all feedback
router.get('/', authorize('admin'), async (req, res) => {
  try {
    const feedbackList = await getFeedback();
    res.status(200).json(feedbackList);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Route to get feedback by ID
router.get('/:id', async (req, res) => {
  try {
    const feedback = await getFeedbackById(req.params.id);
    if (!feedback) {
      return res.status(404).json({ error: 'Feedback not found' });
    }
    if (req.user.role !== 'admin' && feedback.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to access this feedback' });
    }
    res.status(200).json(feedback);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Route to delete feedback
router.delete('/:id', async (req, res) => {
  try {
    const feedback = await getFeedbackById(req.params.id);
    if (!feedback) {
      return res.status(404).json({ error: 'Feedback not found' });
    }
    if (req.user.role !== 'admin' && feedback.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to modify this feedback' });
    }
    const result = await deleteFeedback(req.params.id);
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Feedback not found' });
    }
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Route to update feedback
router.put('/:id', async (req, res) => {
  try {
    const currentFeedback = await getFeedbackById(req.params.id);
    if (!currentFeedback) {
      return res.status(404).json({ error: 'Feedback not found' });
    }
    if (req.user.role !== 'admin' && currentFeedback.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to modify this feedback' });
    }
    const { message, rating } = req.body;
    const feedback = await updateFeedback(req.params.id, { message, rating });
    if (!feedback) {
      return res.status(404).json({ error: 'Feedback not found' });
    }
    res.status(200).json(feedback);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
