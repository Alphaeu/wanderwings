import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from './AuthContext';

vi.mock('../services/api', () => ({
  api: { get: vi.fn(), post: vi.fn() },
  getToken: () => sessionStorage.getItem('wanderwings.session-token'),
  saveToken: token => {
    if (token) sessionStorage.setItem('wanderwings.session-token', token);
    else sessionStorage.removeItem('wanderwings.session-token');
  },
  getErrorMessage: (error, fallback) => error?.message || fallback,
}));

import { api } from '../services/api';

function SessionProbe() {
  const { user, login } = useAuth();
  return (
    <div>
      <span>{user ? `Signed in as ${user.name}` : 'Signed out'}</span>
      <button type="button" onClick={() => login({ email: 'amina@example.test', password: 'a-good-password' })}>Sign in</button>
    </div>
  );
}

describe('account session', () => {
  beforeEach(() => {
    api.get.mockReset();
    api.post.mockReset();
  });

  it('creates a session and loads the authenticated profile', async () => {
    api.post.mockResolvedValue({ data: { token: 'session-token' } });
    api.get.mockResolvedValue({ data: { _id: 'traveler-1', name: 'Amina Okello' } });
    render(<AuthProvider><SessionProbe /></AuthProvider>);

    fireEvent.click(await screen.findByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Signed in as Amina Okello')).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledWith('/auth/login', { email: 'amina@example.test', password: 'a-good-password' });
    expect(sessionStorage.getItem('wanderwings.session-token')).toBe('session-token');
    expect(api.get).toHaveBeenCalledWith('/auth/profile');
  });

  it('clears an invalid stored session when profile lookup is unauthorized', async () => {
    sessionStorage.setItem('wanderwings.session-token', 'expired-token');
    api.get.mockRejectedValue({ response: { status: 401 } });
    render(<AuthProvider><SessionProbe /></AuthProvider>);

    await waitFor(() => expect(screen.getByText('Signed out')).toBeInTheDocument());
    expect(sessionStorage.getItem('wanderwings.session-token')).toBeNull();
  });
});
