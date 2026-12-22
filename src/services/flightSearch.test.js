import { describe, expect, it } from 'vitest';
import { filterFlights, formatDuration, formatPrice } from './flightSearch';

const flights = [
  { _id: '1', origin: 'Nairobi', destination: 'Mombasa', departureTime: '2031-07-14T06:00:00Z', arrivalTime: '2031-07-14T07:15:00Z', seatsAvailable: 4, price: 9500 },
  { _id: '2', origin: 'Nairobi', destination: 'Kisumu', departureTime: '2031-07-14T08:30:00Z', arrivalTime: '2031-07-14T09:10:00Z', seatsAvailable: 2, price: 7200 },
  { _id: '3', origin: 'Nairobi', destination: 'Mombasa', departureTime: '2031-07-14T10:00:00Z', arrivalTime: '2031-07-14T11:00:00Z', seatsAvailable: 0, price: 8100 },
];

describe('flight schedule search', () => {
  it('matches city names without case sensitivity and excludes sold-out flights', () => {
    expect(filterFlights(flights, { origin: 'NAIROBI', destination: 'mombasa' }).map(flight => flight._id)).toEqual(['1']);
  });

  it('matches the selected local departure date and sorts by departure time', () => {
    expect(filterFlights(flights, { date: '2031-07-14' }).map(flight => flight._id)).toEqual(['1', '2']);
  });

  it('returns an empty list when there are no matching routes', () => {
    expect(filterFlights(flights, { origin: 'Nairobi', destination: 'Tokyo' })).toEqual([]);
  });

  it('formats duration and prices for traveler-facing summaries', () => {
    expect(formatDuration('2031-07-14T06:00:00Z', '2031-07-14T07:15:00Z')).toBe('1h 15m');
    expect(formatPrice(9500, 'KES')).toContain('9,500');
  });
});
