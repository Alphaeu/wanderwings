const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const flightRoutes = require('./routes/flightRoutes');
const userRoutes = require('./routes/userRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes'); // New
const bookingRoutes = require('./routes/bookingRoutes'); // New
const flightStatusRoutes = require('./routes/flightStatusRoutes'); // New
const additionalServicesRoutes = require('./routes/additionalServicesRoutes'); // New
const loyaltyRoutes = require('./routes/loyaltyRoutes'); // New
const customerSupportRoutes = require('./routes/customerSupportRoutes'); // New
const trendingDestinationsRoutes = require('./routes/trendingDestinationsRoutes'); // New
const { corsOptions } = require('./config/corsOptions');
const { apiLimiter } = require('./middleware/rateLimit');

dotenv.config();

const app = express();
const corsMiddleware = cors(corsOptions);

app.use((req, res, next) => {
  const origin = req.get('origin');
  if (origin) {
    try {
      if (new URL(origin).host === req.get('host')) return next();
    } catch {
      return corsMiddleware(req, res, next);
    }
  }
  return corsMiddleware(req, res, next);
});

// Connect to Database
connectDB();

// Middleware to parse JSON requests
app.use(express.json());

// Define Routes
app.use('/api/auth', authRoutes);
app.use('/api/flights', flightRoutes);
app.use('/api/users', userRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/feedback', feedbackRoutes); // New
app.use('/api/booking', bookingRoutes); // New
app.use('/api/flight-status', flightStatusRoutes); // New
app.use('/api/additional-services', additionalServicesRoutes); // New
app.use('/api/loyalty', loyaltyRoutes); // New
app.use('/api/customer-support', customerSupportRoutes); // New
app.use('/api/trending-destinations', trendingDestinationsRoutes); // New

const frontendDirectory = path.join(__dirname, 'dist');
app.use(express.static(frontendDirectory));
app.get('*', apiLimiter, (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(frontendDirectory, 'index.html'), error => {
    if (error) next();
  });
});

// Error Handling Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});


