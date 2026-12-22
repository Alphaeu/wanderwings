import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import BookingPage from './BookingPage';

vi.mock('../services/api', () => ({
  api: { get: vi.fn(), post: vi.fn() },
  getErrorMessage: error => error?.message || 'Request failed',
}));
vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { _id: 'traveler-1', name: 'Amina Okello', email: 'amina@example.test' } }),
}));

import { api } from '../services/api';

function CurrentLocation() {
  return <output aria-label="Current page">{useLocation().pathname}</output>;
}

describe('reservation flow', () => {
  beforeEach(() => {
    api.get.mockResolvedValue({
      data: {
        _id: 'flight-1',
        airline: 'Wander Air',
        flightNumber: 'WA204',
        origin: 'Nairobi',
        destination: 'Mombasa',
        departureTime: '2031-07-14T06:00:00Z',
        arrivalTime: '2031-07-14T07:15:00Z',
        seatsAvailable: 12,
        price: 9500,
      },
    });
    api.post.mockResolvedValue({ data: { _id: 'reservation-1' } });
  });

  it('requires a seat reference and saves a reservation against the selected flight', async () => {
    render(
      <MemoryRouter initialEntries={['/book/flight-1']}>
        <Routes>
          <Route path="/book/:flightId" element={<BookingPage />} />
          <Route path="/trips/:bookingId" element={<CurrentLocation />} />
        </Routes>
      </MemoryRouter>
    );

    const seat = await screen.findByLabelText('Seat preference');
    fireEvent.change(seat, { target: { value: '12a' } });
    fireEvent.click(screen.getByRole('button', { name: /continue to reservation/i }));

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/booking', { flightId: 'flight-1', seatNumber: '12A' }));
    expect(await screen.findByLabelText('Current page')).toHaveTextContent('/trips/reservation-1');
  });
});
