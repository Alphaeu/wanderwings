import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import FlightSearchForm from './FlightSearchForm';

function CurrentLocation() {
  const location = useLocation();
  return <output aria-label="Current search URL">{location.pathname}{location.search}</output>;
}

describe('flight search form', () => {
  it('submits route and date filters to the schedule results page', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<><FlightSearchForm /><CurrentLocation /></>} />
          <Route path="/flights" element={<CurrentLocation />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText('From'), { target: { value: 'Nairobi' } });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: 'Mombasa' } });
    fireEvent.change(screen.getByLabelText('Departure'), { target: { value: '2031-07-14' } });
    fireEvent.click(screen.getByRole('button', { name: /search flights/i }));

    expect(screen.getByLabelText('Current search URL')).toHaveTextContent('/flights?origin=Nairobi&destination=Mombasa&date=2031-07-14');
  });

  it('explains why identical origin and destination cannot be searched', () => {
    render(<MemoryRouter><FlightSearchForm /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText('From'), { target: { value: 'Nairobi' } });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: 'nairobi' } });
    fireEvent.click(screen.getByRole('button', { name: /search flights/i }));
    expect(screen.getByRole('alert')).toHaveTextContent('Choose two different places');
  });
});
