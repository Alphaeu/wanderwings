import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FeedbackMessage, LoadingState, PageHeading } from '../components/FeedbackMessage';
import { useAuth } from '../context/AuthContext';
import { api, getErrorMessage } from '../services/api';
import { formatDateTime, formatPrice } from '../services/flightSearch';

export default function BookingPage() {
  const { flightId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [flight, setFlight] = useState(null);
  const [seatNumber, setSeatNumber] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.get(`/flights/${encodeURIComponent(flightId)}`)
      .then(({ data }) => { if (active) setFlight(data); })
      .catch(reason => { if (active) setError(getErrorMessage(reason, 'We could not find this flight.')); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [flightId]);

  const submit = async event => {
    event.preventDefault();
    if (!user) {
      navigate(`/sign-in?next=${encodeURIComponent(`/book/${flightId}`)}`);
      return;
    }
    if (!flight || Number(flight.seatsAvailable) < 1) {
      setError('This flight is no longer showing seats available.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/booking', { flightId, seatNumber: seatNumber.trim().toUpperCase() });
      navigate(`/trips/${data._id}`, { replace: true });
    } catch (reason) {
      setError(getErrorMessage(reason, 'We could not save this reservation.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="content-page"><LoadingState label="Loading flight details…" /></div>;
  if (error && !flight) return <div className="content-page"><FeedbackMessage>{error}</FeedbackMessage><Link className="arrow-link" to="/flights">Back to flight search</Link></div>;
  if (!flight) return null;

  return (
    <div className="content-page booking-page">
      <PageHeading eyebrow="ONE MORE STEP" title="Make it yours">Your reservation is saved to your account. Choose a seat reference to continue.</PageHeading>
      <div className="booking-layout">
        <section className="booking-main">
          <div className="step-indicator"><span className="step-indicator__active">1</span><span>Traveler & seat</span><i /><span>2</span><span>Reservation</span></div>
          <div className="form-card">
            <p className="eyebrow">TRAVELER 1 · ADULT</p>
            <h2>{user?.name || 'Your traveler details'}</h2>
            <p className="muted-copy">{user?.email || 'Sign in to create a reservation.'}</p>
            <form className="stacked-form" onSubmit={submit}>
              <label className="field">
                <span>Seat preference</span>
                <input autoComplete="off" maxLength="8" minLength="1" required placeholder="For example, 12A" value={seatNumber} onChange={event => setSeatNumber(event.target.value)} />
              </label>
              <p className="inline-note">Enter a seat reference to save with your reservation. The current schedule service does not confirm seat inventory.</p>
              <FeedbackMessage>{error}</FeedbackMessage>
              <button className="button button--primary button--wide" type="submit" disabled={submitting || Number(flight.seatsAvailable) < 1}>
                {submitting ? 'Saving reservation…' : user ? 'Continue to reservation' : 'Sign in to continue'}
              </button>
            </form>
          </div>
          <p className="secure-note"><span aria-hidden="true">⌑</span> Your account credentials are sent securely to the airline service.</p>
        </section>
        <aside className="trip-summary">
          <p className="eyebrow">YOUR FLIGHT</p>
          <h2>{flight.origin} <span aria-hidden="true">→</span> {flight.destination}</h2>
          <div className="summary-line"><span>Airline</span><strong>{flight.airline}</strong></div>
          <div className="summary-line"><span>Flight</span><strong>{flight.flightNumber}</strong></div>
          <div className="summary-line"><span>Departure</span><strong>{formatDateTime(flight.departureTime)}</strong></div>
          <div className="summary-line"><span>Arrival</span><strong>{formatDateTime(flight.arrivalTime)}</strong></div>
          <div className="summary-line summary-line--price"><span>Flight price</span><strong>{formatPrice(flight.price, import.meta.env.VITE_PAYMENT_CURRENCY || 'KES')}</strong></div>
          <p className="summary-footnote">The flight price is provided by the schedule service. Payment and seat availability are not confirmed at this step.</p>
        </aside>
      </div>
    </div>
  );
}
