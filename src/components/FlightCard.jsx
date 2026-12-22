import React from 'react';
import { Link } from 'react-router-dom';
import { formatDateTime, formatDuration, formatPrice } from '../services/flightSearch';

export default function FlightCard({ flight }) {
  const duration = formatDuration(flight.departureTime, flight.arrivalTime);
  return (
    <article className="flight-card">
      <div className="flight-card__airline">
        <span className="airline-mark" aria-hidden="true">W</span>
        <div>
          <strong>{flight.airline || 'WonderWings partner'}</strong>
          <span>{flight.flightNumber}</span>
        </div>
      </div>
      <div className="flight-route">
        <div>
          <strong>{flight.origin}</strong>
          <span>{formatDateTime(flight.departureTime, { dateStyle: undefined })}</span>
        </div>
        <div className="flight-route__duration">
          <span>{duration || 'Direct'}</span>
          <i aria-hidden="true" />
          <small>Nonstop</small>
        </div>
        <div className="flight-route__arrival">
          <strong>{flight.destination}</strong>
          <span>{formatDateTime(flight.arrivalTime, { dateStyle: undefined })}</span>
        </div>
      </div>
      <div className="flight-card__offer">
        <span className="seat-note">{flight.seatsAvailable} seats shown available</span>
        <strong>{formatPrice(flight.price, import.meta.env.VITE_PAYMENT_CURRENCY || 'KES')}</strong>
        <span className="fare-note">per traveler · taxes may vary</span>
        <Link className="button button--primary button--small" to={`/book/${flight._id}`}>Choose flight</Link>
      </div>
    </article>
  );
}
