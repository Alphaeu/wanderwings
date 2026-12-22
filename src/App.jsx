import React from 'react';
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { LoadingState } from './components/FeedbackMessage';
import SiteLayout from './components/SiteLayout';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import BookingPage from './pages/BookingPage';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import { TripsPage, TripDetailPage } from './pages/TripsPage';
import SupportPage from './pages/SupportPage';

function RequireAuth() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingState label="Checking your account…" />;
  if (!user) {
    const next = `${location.pathname}${location.search}`;
    return <Navigate to={`/sign-in?next=${encodeURIComponent(next)}`} replace />;
  }
  return <Outlet />;
}

function NotFoundPage() {
  return (
    <div className="empty-state not-found">
      <span className="empty-state__icon" aria-hidden="true">⌁</span>
      <p className="eyebrow">A LITTLE OFF COURSE</p>
      <h1>We can’t find that page</h1>
      <p>The address may have changed, but there are plenty of places to go from here.</p>
      <Link className="button button--primary" to="/">Back to Wanderwings</Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route index element={<HomePage />} />
            <Route path="flights" element={<SearchPage />} />
            <Route path="sign-in" element={<AuthPage />} />
            <Route path="create-account" element={<AuthPage createAccount />} />
            <Route element={<RequireAuth />}>
              <Route path="book/:flightId" element={<BookingPage />} />
              <Route path="trips" element={<TripsPage />} />
              <Route path="trips/:bookingId" element={<TripDetailPage />} />
              <Route path="support" element={<SupportPage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
