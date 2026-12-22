// paymentController.js

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const paypal = require('paypal-rest-sdk');
const axios = require('axios');
const moment = require('moment');
const base64 = require('base-64');
const Booking = require('../models/Booking');
const isMongoId = require('../utils/isMongoId');
const PAYMENT_CURRENCY = (process.env.PAYMENT_CURRENCY || 'KES').toUpperCase();
const MPESA_BASE_URL = process.env.MPESA_ENV === 'production'
  ? 'https://api.safaricom.co.ke'
  : 'https://sandbox.safaricom.co.ke';

paypal.configure({
  mode: process.env.PAYPAL_MODE || 'sandbox',
  client_id: process.env.PAYPAL_CLIENT_ID,
  client_secret: process.env.PAYPAL_CLIENT_SECRET,
});

const getBookingForPayment = async (req, res) => {
  if (!isMongoId(req.body.bookingId)) {
    res.status(400).json({ message: 'Invalid booking ID' });
    return null;
  }

  const booking = await Booking.findOne({
    _id: req.body.bookingId,
    user: req.user._id,
  }).populate('flight');

  if (!booking) {
    res.status(404).json({ message: 'Booking not found' });
    return null;
  }

  const amount = Number(booking.flight?.price);
  if (!Number.isFinite(amount) || amount <= 0) {
    res.status(400).json({ message: 'Booking has an invalid payment amount' });
    return null;
  }

  return { booking, amount };
};

// Stripe Payment Processing
const processStripePayment = async (req, res) => {
  try {
    const paymentDetails = await getBookingForPayment(req, res);
    if (!paymentDetails) return;

    const { amount } = paymentDetails;
    const { source } = req.body;
    if (!/^[A-Z]{3}$/.test(PAYMENT_CURRENCY)) {
      return res.status(500).json({ message: 'Payment currency is not configured correctly' });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: PAYMENT_CURRENCY.toLowerCase(),
      source,
      description: `Flight booking ${paymentDetails.booking._id}`,
    });

    res.json({ id: paymentIntent.id, client_secret: paymentIntent.client_secret });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// PayPal Payment Processing
const processPaypalPayment = async (req, res) => {
  try {
    const paymentDetails = await getBookingForPayment(req, res);
    if (!paymentDetails) return;

    if (!/^[A-Z]{3}$/.test(PAYMENT_CURRENCY)) {
      return res.status(500).json({ message: 'Payment currency is not configured correctly' });
    }
    if (!process.env.PAYPAL_RETURN_URL || !process.env.PAYPAL_CANCEL_URL) {
      return res.status(503).json({ message: 'PayPal redirect URLs are not configured' });
    }

    const createPaymentJson = {
      intent: 'sale',
      payer: { payment_method: 'paypal' },
      redirect_urls: {
        return_url: process.env.PAYPAL_RETURN_URL,
        cancel_url: process.env.PAYPAL_CANCEL_URL,
      },
      transactions: [{
        amount: { currency: PAYMENT_CURRENCY, total: paymentDetails.amount.toFixed(2) },
        description: `Flight booking ${paymentDetails.booking._id}`,
      }],
    };

    paypal.payment.create(createPaymentJson, (error, payment) => {
      if (error) {
        console.error(error.message);
        return res.status(502).json({ message: 'Payment provider request failed' });
      }
      return res.status(201).json({ payment });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Mpesa Token Generation
const generateMpesaToken = async () => {
  const { MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET } = process.env;
  const auth = 'Basic ' + base64.encode(`${MPESA_CONSUMER_KEY}:${MPESA_CONSUMER_SECRET}`);

  try {
    const response = await axios.get(
      `${MPESA_BASE_URL}/oauth/v1/generate?grant_type=client_credentials`,
      { headers: { Authorization: auth } }
    );

    return response.data.access_token;
  } catch (error) {
    console.error('Error generating Mpesa token:', error);
    throw error;
  }
};

// Mpesa Payment Processing
const processMpesaPayment = async (req, res) => {
  const { phoneNumber } = req.body;
  const { MPESA_SHORTCODE, MPESA_PASSKEY } = process.env;

  try {
    const paymentDetails = await getBookingForPayment(req, res);
    if (!paymentDetails) return;
    const callbackUrl = process.env.MPESA_CALLBACK_URL;
    if (!callbackUrl) {
      return res.status(503).json({ message: 'M-Pesa callback URL is not configured' });
    }
    if (typeof phoneNumber !== 'string' || !/^\d{10,15}$/.test(phoneNumber)) {
      return res.status(400).json({ message: 'A valid phone number is required' });
    }

    const token = await generateMpesaToken();
    const timestamp = moment().format('YYYYMMDDHHmmss');
    const password = base64.encode(`${MPESA_SHORTCODE}${MPESA_PASSKEY}${timestamp}`);

    const response = await axios.post(
      `${MPESA_BASE_URL}/mpesa/stkpush/v1/processrequest`,
      {
        BusinessShortCode: MPESA_SHORTCODE,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: Math.round(paymentDetails.amount),
        PartyA: phoneNumber,
        PartyB: MPESA_SHORTCODE,
        PhoneNumber: phoneNumber,
        CallBackURL: callbackUrl,
        AccountReference: 'EasyTravel',
        TransactionDesc: 'Payment for travel services',
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    if (response.data.ResponseCode === '0') {
      res.status(201).json({ message: 'Payment initiated successfully', response: response.data });
    } else {
      res.status(400).json({ message: 'Payment initiation failed', response: response.data });
    }
  } catch (error) {
    console.error('Error processing Mpesa payment:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Export the payment processing functions
module.exports = { processStripePayment, processPaypalPayment, processMpesaPayment };
