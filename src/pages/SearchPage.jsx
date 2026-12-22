import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import FlightCard from '../components/FlightCard';
import FlightSearchForm from '../components/FlightSearchForm';
import { FeedbackMessage, LoadingState, PageHeading } from '../components/FeedbackMessage';
import { api, getErrorMessage } from '../services/api';
import { filterFlights } from '../services/flightSearch';

export default function SearchPage() {
  const [params] = useSearchParams();
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const filters = useMemo(() => ({
    origin: params.get('origin') || '',
    destination: params.get('destination') || '',
    date: params.get('date') || '',
  }), [params]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api.get('/flights')
      .then(({ data }) => {
        if (active) setFlights(Array.isArray(data) ? data : []);
      })
      .catch(reason => {
        if (active) setError(getErrorMessage(reason, 'We could not load flights right now.'));
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const results = useMemo(() => filterFlights(flights, filters), [flights, filters]);
  const routeTitle = [filters.origin, filters.destination].filter(Boolean).join(' → ');

  return (
    <div className="content-page">
      <PageHeading eyebrow="THE FUN PART" title={routeTitle || 'Find your flight'}>
        {filters.date ? `Flights departing ${new Date(`${filters.date}T12:00:00`).toLocaleDateString(undefined, { dateStyle: 'long' })}` : 'Explore schedules from our airline partners.'}
      </PageHeading>
      <div className="search-panel search-panel--results">
        <FlightSearchForm compact />
      </div>
      <div className="results-toolbar">
        <h2>{loading ? 'Checking schedules…' : `${results.length} ${results.length === 1 ? 'flight' : 'flights'} to explore`}</h2>
        <span>Sorted by departure</span>
      </div>
      {loading && <LoadingState label="Finding available schedules…" />}
      <FeedbackMessage>{error}</FeedbackMessage>
      {!loading && !error && !results.length && (
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true">⌁</span>
          <h2>No flights matched those details</h2>
          <p>Try a different city or date. Search only includes schedules currently published by the airline.</p>
          <Link className="button button--primary" to="/flights">Clear search</Link>
        </div>
      )}
      {!loading && !error && results.length > 0 && (
        <div className="flight-list">{results.map(flight => <FlightCard key={flight._id} flight={flight} />)}</div>
      )}
      <p className="results-note">Prices and seat counts are provided by the schedule service and may change before booking. One traveler per reservation at this time.</p>
    </div>
  );
}
