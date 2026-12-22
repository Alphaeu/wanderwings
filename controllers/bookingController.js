// ../controllers/bookingController.js
const Booking = require('../models/Booking');
const Flight = require('../models/Flight');
const isMongoId = require('../utils/isMongoId');

// Create a new booking
exports.createBooking = async (req, res) => {
  try {
    const { flightId, seatNumber } = req.body;

    if (!isMongoId(flightId)) {
      return res.status(400).json({ msg: 'Invalid flight ID' });
    }

    const flight = await Flight.findById(flightId);
    if (!flight) {
      return res.status(404).json({ msg: 'Flight not found' });
    }

    const booking = new Booking({ flight: flightId, user: req.user._id, seatNumber });
    await booking.save();
    res.status(201).json(booking);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Get a booking by its ID
exports.getBookingById = async (req, res) => {
  try {
    const query = { _id: req.params.id };
    if (req.user.role !== 'admin') {
      query.user = req.user._id;
    }
    const booking = await Booking.findOne(query).populate('flight');
    if (!booking) {
      return res.status(404).json({ msg: 'Booking not found' });
    }
    res.json(booking);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Get all bookings for a specific user
exports.getUserBookings = async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.id !== req.params.userId) {
      return res.status(403).json({ msg: 'Not authorized to access these bookings' });
    }
    const bookings = await Booking.find({ user: req.params.userId }).populate('flight');
    res.json(bookings);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Update an existing booking
exports.updateBooking = async (req, res) => {
  try {
    const { seatNumber } = req.body;

    const query = { _id: req.params.id };
    if (req.user.role !== 'admin') {
      query.user = req.user._id;
    }
    const booking = await Booking.findOne(query);
    if (!booking) {
      return res.status(404).json({ msg: 'Booking not found' });
    }

    booking.seatNumber = seatNumber || booking.seatNumber;
    await booking.save();

    res.json(booking);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Cancel a booking
exports.cancelBooking = async (req, res) => {
  try {
    const query = { _id: req.params.id };
    if (req.user.role !== 'admin') {
      query.user = req.user._id;
    }
    const booking = await Booking.findOneAndDelete(query);
    if (!booking) {
      return res.status(404).json({ msg: 'Booking not found' });
    }
    res.json({ msg: 'Booking cancelled' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
