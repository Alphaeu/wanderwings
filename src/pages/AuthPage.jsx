import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { FeedbackMessage } from '../components/FeedbackMessage';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

function getSafeNextPath(value) {
  return value?.startsWith('/') && !value.startsWith('//') ? value : '/trips';
}

export default function AuthPage({ createAccount = false }) {
  const { user, loading, login, register } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const nextPath = getSafeNextPath(params.get('next'));

  useEffect(() => {
    if (user && !loading) navigate(nextPath, { replace: true });
  }, [user, loading, navigate, nextPath]);

  if (loading) return null;
  if (user) return <Navigate to={nextPath} replace />;

  const submit = async event => {
    event.preventDefault();
    setError('');
    if (createAccount && password !== confirmPassword) {
      setError('Those passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = createAccount ? { name: name.trim(), email: email.trim(), password } : { email: email.trim(), password };
      await (createAccount ? register(payload) : login(payload));
      navigate(nextPath, { replace: true });
    } catch (reason) {
      setError(getErrorMessage(reason, 'We could not sign you in. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link className="back-link" to="/">← Back to Wanderwings</Link>
        <p className="eyebrow">{createAccount ? 'YOUR JOURNEY STARTS HERE' : 'WELCOME BACK'}</p>
        <h1>{createAccount ? 'Create your account' : 'Sign in to your account'}</h1>
        <p className="auth-card__intro">{createAccount ? 'Keep your reservations and travel details close at hand.' : 'Pick up right where your next journey begins.'}</p>
        <FeedbackMessage>{error}</FeedbackMessage>
        <form className="stacked-form" onSubmit={submit}>
          {createAccount && (
            <label className="field">
              <span>Full name</span>
              <input autoComplete="name" minLength="2" maxLength="80" required value={name} onChange={event => setName(event.target.value)} />
            </label>
          )}
          <label className="field">
            <span>Email address</span>
            <input autoComplete="email" type="email" maxLength="254" required value={email} onChange={event => setEmail(event.target.value)} />
          </label>
          <label className="field">
            <span>Password</span>
            <input autoComplete={createAccount ? 'new-password' : 'current-password'} type="password" minLength="8" required value={password} onChange={event => setPassword(event.target.value)} />
          </label>
          {createAccount && (
            <label className="field">
              <span>Confirm password</span>
              <input autoComplete="new-password" type="password" minLength="8" required value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} />
            </label>
          )}
          <button className="button button--primary button--wide" disabled={submitting} type="submit">
            {submitting ? 'One moment…' : createAccount ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <p className="auth-card__switch">
          {createAccount ? 'Already travelling with us?' : 'New to Wanderwings?'}{' '}
          <Link to={createAccount ? `/sign-in?next=${encodeURIComponent(nextPath)}` : `/create-account?next=${encodeURIComponent(nextPath)}`}>
            {createAccount ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
        <p className="privacy-note">Your sign-in stays in this browser session. Always use a unique password for your account.</p>
      </div>
      <aside className="auth-aside">
        <span className="auth-aside__sun" />
        <p className="eyebrow eyebrow--light">THE WORLD IS WAITING</p>
        <blockquote>“The best journeys answer questions you didn’t even know to ask.”</blockquote>
        <span>Make room for somewhere new.</span>
      </aside>
    </div>
  );
}
