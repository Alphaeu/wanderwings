import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FeedbackMessage, LoadingState, PageHeading } from '../components/FeedbackMessage';
import { useAuth } from '../context/AuthContext';
import { api, getErrorMessage } from '../services/api';
import { formatDateTime, formatPrice } from '../services/flightSearch';

export function TripsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.get(`/booking/user/${encodeURIComponent(user._id)}`)
      .then(({ data }) => { if (active) setBookings(Array.isArray(data) ? data : []); })
      .catch(reason => { if (active) setError(getErrorMessage(reason, 'We could not load your reservations.')); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user._id]);

  return (
    <div className="content-page">
      <PageHeading eyebrow="YOUR WANDERWINGS" title="My trips">Your reservations, all in one place. Keep your details nearby before you go.</PageHeading>
      <div className="loyalty-strip">
        <span className="loyalty-strip__icon" aria-hidden="true">✳</span>
        <div><strong>Your journey count starts here</strong><p>Current rewards balance: {Number(user.loyaltyPoints) || 0} points</p></div>
        <Link to="/support" className="arrow-link">Need a hand? <span aria-hidden="true">↗</span></Link>
      </div>
      {loading && <LoadingState label="Finding your reservations…" />}
      <FeedbackMessage>{error}</FeedbackMessage>
      {!loading && !error && !bookings.length && (
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true">✈</span>
          <h2>Your next trip starts here</h2>
          <p>When you make a reservation, its flight details will be saved here.</p>
          <Link className="button button--primary" to="/flights">Find a flight</Link>
        </div>
      )}
      {!loading && bookings.length > 0 && (
        <div className="trip-list">
          {bookings.map(booking => {
            const flight = booking.flight;
            return (
              <article className="trip-card" key={booking._id}>
                <div className="trip-card__date">
                  <span>{flight?.departureTime ? new Date(flight.departureTime).toLocaleDateString(undefined, { month: 'short' }) : '—'}</span>
                  <strong>{flight?.departureTime ? new Date(flight.departureTime).getDate() : '—'}</strong>
                </div>
                <div className="trip-card__route">
                  <span className="trip-status"><i /> {booking.status || 'Reservation saved'}</span>
                  <h2>{flight?.origin || 'Flight details'} <span aria-hidden="true">→</span> {flight?.destination || 'available'}</h2>
                  <p>{flight?.airline} · {flight?.flightNumber} · {formatDateTime(flight?.departureTime)}</p>
                </div>
                <div className="trip-card__price">
                  <strong>{formatPrice(flight?.price, import.meta.env.VITE_PAYMENT_CURRENCY || 'KES')}</strong>
                  <Link className="arrow-link" to={`/trips/${booking._id}`}>View details <span aria-hidden="true">↗</span></Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function TripDetailPage() {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [paying, setPaying] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState('');

  const loadBooking = useCallback(async () => {
    try {
      const { data } = await api.get(`/booking/${encodeURIComponent(bookingId)}`);
      setBooking(data);
    } catch (reason) {
      setError(getErrorMessage(reason, 'We could not load this reservation.'));
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => { loadBooking(); }, [loadBooking]);

  const startMpesaPayment = async event => {
    event.preventDefault();
    setPaying(true);
    setError('');
    setPaymentMessage('');
    try {
      const { data } = await api.post('/payments/mpesa', {
        bookingId,
        phoneNumber: phoneNumber.replace(/\D/g, ''),
      });
      setPaymentMessage(data.message || 'Payment request sent. Follow the prompt on your phone.');
    } catch (reason) {
      setError(getErrorMessage(reason, 'The payment request could not be started.'));
    } finally {
      setPaying(false);
    }
  };

  if (loading) return <div className="content-page"><LoadingState label="Loading reservation…" /></div>;
  if (error && !booking) return <div className="content-page"><FeedbackMessage>{error}</FeedbackMessage><Link className="arrow-link" to="/trips">Back to My trips</Link></div>;
  if (!booking) return null;

  const flight = booking.flight || {};
  return (
    <div className="content-page">
      <PageHeading eyebrow="RESERVATION DETAILS" title="Your trip is taking shape">Reservation reference <span className="reference-code">{booking._id}</span></PageHeading>
      <div className="confirmation-banner">
        <span aria-hidden="true">✓</span>
        <div><strong>Your reservation is on record</strong><p>Check your flight details below. The airline schedule remains the source of truth for availability.</p></div>
      </div>
      <div className="booking-layout detail-layout">
        <section className="booking-main">
          <div className="form-card">
            <p className="eyebrow">{flight.airline || 'AIRLINE'} · {flight.flightNumber || 'FLIGHT'}</p>
            <h2 className="detail-route">{flight.origin || '—'} <span aria-hidden="true">→</span> {flight.destination || '—'}</h2>
            <div className="detail-times">
              <div><span>Departure</span><strong>{formatDateTime(flight.departureTime)}</strong></div>
              <div><span>Arrival</span><strong>{formatDateTime(flight.arrivalTime)}</strong></div>
            </div>
            <div className="summary-line"><span>Seat preference</span><strong>{booking.seatNumber || 'Not selected'}</strong></div>
            <div className="summary-line"><span>Reservation status</span><strong>{booking.status || 'Saved'}</strong></div>
          </div>
          <Link className="arrow-link back-trips-link" to="/trips">← Back to My trips</Link>
        </section>
        <aside className="trip-summary payment-panel">
          <p className="eyebrow">PAYMENT OPTIONS</p>
          <h2>{formatPrice(flight.price, import.meta.env.VITE_PAYMENT_CURRENCY || 'KES')}</h2>
          <p className="payment-disclaimer">Secure payment requests are sent to the configured provider. The current service does not record provider settlement or update this reservation's payment status.</p>
          <form className="stacked-form" onSubmit={startMpesaPayment}>
            <label className="field">
              <span>M-Pesa phone number</span>
              <input inputMode="tel" autoComplete="tel" maxLength="16" placeholder="2547XXXXXXXX" required value={phoneNumber} onChange={event => setPhoneNumber(event.target.value)} />
            </label>
            <FeedbackMessage>{error}</FeedbackMessage>
            {paymentMessage && <FeedbackMessage tone="success">{paymentMessage} Please confirm the prompt on your phone. Payment settlement is not yet visible in this app.</FeedbackMessage>}
            <button className="button button--primary button--wide" type="submit" disabled={paying}>
              {paying ? 'Contacting M-Pesa…' : 'Request M-Pesa payment'}
            </button>
          </form>
          <p className="summary-footnote">Only continue if payment configuration is enabled by the airline. Never share your PIN.</p>
        </aside>
      </div>
    </div>
  );
}
