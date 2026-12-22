const Ticket = require('../models/Ticket');

// Create a new support ticket
exports.createTicket = async (req, res) => {
  try {
    const { subject, description } = req.body;

    const ticket = new Ticket({
      subject,
      description,
      userId: req.user._id,
      status: 'open'
    });

    await ticket.save();
    res.status(201).json(ticket);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Get a support ticket by its ID
exports.getTicketById = async (req, res) => {
  try {
    const query = { _id: req.params.id };
    if (req.user.role !== 'admin') {
      query.userId = req.user._id;
    }
    const ticket = await Ticket.findOne(query);
    if (!ticket) {
      return res.status(404).json({ msg: 'Ticket not found' });
    }
    res.json(ticket);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Get all tickets for a specific user
exports.getUserTickets = async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.id !== req.params.userId) {
      return res.status(403).json({ msg: 'Not authorized to access these tickets' });
    }
    const tickets = await Ticket.find({ userId: req.params.userId });
    res.json(tickets);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Update an existing support ticket
exports.updateTicket = async (req, res) => {
  try {
    const { subject, description, status } = req.body;

    const query = { _id: req.params.id };
    if (req.user.role !== 'admin') {
      query.userId = req.user._id;
    }
    const ticket = await Ticket.findOne(query);
    if (!ticket) {
      return res.status(404).json({ msg: 'Ticket not found' });
    }

    ticket.subject = subject || ticket.subject;
    ticket.description = description || ticket.description;
    if (req.user.role === 'admin' && status) {
      ticket.status = status;
    }

    await ticket.save();
    res.json(ticket);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Delete a support ticket
exports.deleteTicket = async (req, res) => {
  try {
    const query = { _id: req.params.id };
    if (req.user.role !== 'admin') {
      query.userId = req.user._id;
    }
    const ticket = await Ticket.findOneAndDelete(query);
    if (!ticket) {
      return res.status(404).json({ msg: 'Ticket not found' });
    }
    res.json({ msg: 'Ticket deleted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
