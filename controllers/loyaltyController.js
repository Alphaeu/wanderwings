const LoyaltyProgram = require('../models/LoyaltyProgram');
const User = require('../models/User');
const isMongoId = require('../utils/isMongoId');

// Get details of the loyalty program
exports.getLoyaltyProgram = async (req, res) => {
  try {
    const program = await LoyaltyProgram.findOne();
    if (!program) {
      return res.status(404).json({ msg: 'Loyalty program not found' });
    }
    res.json(program);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Add loyalty points to a user's account
exports.addLoyaltyPoints = async (req, res) => {
  try {
    const { userId, points } = req.body;

    if (!isMongoId(userId) || !Number.isSafeInteger(points) || points <= 0) {
      return res.status(400).json({ msg: 'Invalid input' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    user.loyaltyPoints += points;
    await user.save();
    res.json({ msg: 'Loyalty points added', userId: user._id, loyaltyPoints: user.loyaltyPoints });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Redeem loyalty points from a user's account
exports.redeemLoyaltyPoints = async (req, res) => {
  try {
    const requestedUserId = req.user.role === 'admin' ? req.body.userId : req.user._id.toString();
    const { points } = req.body;

    if (!isMongoId(requestedUserId) || !Number.isSafeInteger(points) || points <= 0) {
      return res.status(400).json({ msg: 'Invalid input' });
    }

    const user = await User.findById(requestedUserId);
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    if (user.loyaltyPoints < points) {
      return res.status(400).json({ msg: 'Insufficient points' });
    }

    user.loyaltyPoints -= points;
    await user.save();
    res.json({ msg: 'Loyalty points redeemed', userId: user._id, loyaltyPoints: user.loyaltyPoints });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Get a user's loyalty status
exports.getUserLoyaltyStatus = async (req, res) => {
  try {
    const userId = req.user.role === 'admin' ? req.params.userId : req.user._id.toString();

    if (!isMongoId(userId)) {
      return res.status(400).json({ msg: 'Invalid user ID' });
    }
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    res.json({
      userId: user._id,
      loyaltyPoints: user.loyaltyPoints
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
