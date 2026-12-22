import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import FlightSearchForm from '../components/FlightSearchForm';
import { api } from '../services/api';
import { formatDateTime, formatPrice } from '../services/flightSearch';

export default function HomePage() {
  const [highlights, setHighlights] = useState([]);

  useEffect(() => {
    let active = true;
    api.get('/flights')
      .then(({ data }) => {
        if (active && Array.isArray(data)) {
          setHighlights(data.filter(flight => Number(flight.seatsAvailable) > 0).slice(0, 3));
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero__copy">
          <p className="eyebrow eyebrow--light"><span className="eyebrow-dot" /> YOUR NEXT CHAPTER IS OUT THERE</p>
          <h1>Go a little<br /><em>further.</em></h1>
          <p className="hero__intro">Find the flight that feels right, then leave the rest of the planning to us.</p>
          <div className="hero__trust">
            <span><b aria-hidden="true">✓</b> Clear, up-front fares</span>
            <span><b aria-hidden="true">✓</b> Real schedules from our partners</span>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-art__sun" />
          <div className="hero-art__orbit hero-art__orbit--one" />
          <div className="hero-art__orbit hero-art__orbit--two" />
          <div className="hero-art__plane">✈</div>
          <div className="hero-art__caption"><span>THE WORLD,</span><strong>OPEN WIDE</strong></div>
        </div>
        <div className="hero__stamp" aria-hidden="true"><span>TAKE THE</span><strong>SCENIC<br />ROUTE</strong><i>✳</i></div>
      </section>

      <section className="search-panel" aria-labelledby="search-title">
        <div className="search-panel__heading">
          <div>
            <p className="eyebrow">PLAN YOUR GETAWAY</p>
            <h2 id="search-title">Where to next?</h2>
          </div>
          <span className="trip-type"><span aria-hidden="true">↗</span> One way</span>
        </div>
        <FlightSearchForm />
        <p className="search-footnote">Search currently shows published flights in the airline schedule. Routes and dates are matched against available listings.</p>
      </section>

      <section className="benefits" aria-label="The Wanderwings difference">
        <div className="benefit">
          <span className="benefit__icon" aria-hidden="true">◎</span>
          <div><h3>Good choices, simply</h3><p>Compare available schedules in one easy place.</p></div>
        </div>
        <div className="benefit">
          <span className="benefit__icon benefit__icon--gold" aria-hidden="true">↗</span>
          <div><h3>Made for your kind of trip</h3><p>From a quick escape to a long-awaited reunion.</p></div>
        </div>
        <div className="benefit">
          <span className="benefit__icon benefit__icon--coral" aria-hidden="true">♡</span>
          <div><h3>Here when you need us</h3><p>Keep your reservation details together in My trips.</p></div>
        </div>
      </section>

      <section className="route-highlights">
        <div className="section-heading">
          <div><p className="eyebrow">A LITTLE INSPIRATION</p><h2>Journeys worth taking</h2></div>
          <Link className="arrow-link" to="/flights">Explore flights <span aria-hidden="true">↗</span></Link>
        </div>
        {highlights.length ? (
          <div className="highlight-grid">
            {highlights.map((flight, index) => (
              <Link className={`highlight-card highlight-card--${index + 1}`} to={`/flights?origin=${encodeURIComponent(flight.origin)}&destination=${encodeURIComponent(flight.destination)}`} key={flight._id}>
                <span className="highlight-card__eyebrow">{flight.airline || 'A new journey awaits'}</span>
                <strong>{flight.origin} <span aria-hidden="true">→</span> {flight.destination}</strong>
                <span>{formatDateTime(flight.departureTime)} · from {formatPrice(flight.price)}</span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="schedule-note">
            <span className="schedule-note__icon" aria-hidden="true">✧</span>
            <div><strong>Ready when your schedule is.</strong><p>Flight highlights will appear here as soon as partner schedules are available.</p></div>
            <Link to="/flights" className="arrow-link">Browse schedules <span aria-hidden="true">↗</span></Link>
          </div>
        )}
      </section>

      <section className="closing-callout">
        <div><p className="eyebrow eyebrow--light">GO ON, MAKE THE PLAN</p><h2>Somewhere new<br />is closer than you think.</h2></div>
        <Link className="button button--cream" to="/flights">Find your flight <span aria-hidden="true">↗</span></Link>
        <span className="closing-callout__spark" aria-hidden="true">✳</span>
      </section>
    </>
  );
}
