import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const today = () => {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
};

export default function FlightSearchForm({ compact = false }) {
  const navigate = useNavigate();
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState('');
  const [formError, setFormError] = useState('');

  const swap = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  const submit = event => {
    event.preventDefault();
    if (origin.trim() && origin.trim().toLowerCase() === destination.trim().toLowerCase()) {
      setFormError('Choose two different places to continue.');
      return;
    }
    setFormError('');
    const params = new URLSearchParams();
    if (origin.trim()) params.set('origin', origin.trim());
    if (destination.trim()) params.set('destination', destination.trim());
    if (date) params.set('date', date);
    navigate(`/flights?${params.toString()}`);
  };

  return (
    <form className={`search-form${compact ? ' search-form--compact' : ''}`} onSubmit={submit}>
      <div className="search-form__fields">
        <label className="field">
          <span>From</span>
          <input value={origin} onChange={event => setOrigin(event.target.value)} placeholder="City or airport" autoComplete="address-level2" />
        </label>
        <button className="swap-button" type="button" onClick={swap} aria-label="Swap departure and destination">⇄</button>
        <label className="field">
          <span>To</span>
          <input value={destination} onChange={event => setDestination(event.target.value)} placeholder="Where to?" autoComplete="off" />
        </label>
        <label className="field field--date">
          <span>Departure</span>
          <input type="date" min={today()} value={date} onChange={event => setDate(event.target.value)} />
        </label>
        <div className="field field--travelers">
          <span>Travelers</span>
          <strong>1 adult</strong>
        </div>
      </div>
      {formError && <p className="field-error" role="alert">{formError}</p>}
      <button className="button button--primary search-submit" type="submit">
        <span aria-hidden="true">⌕</span> Search flights
      </button>
    </form>
  );
}
