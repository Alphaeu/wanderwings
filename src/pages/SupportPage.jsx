import React, { useEffect, useState } from 'react';
import { FeedbackMessage, LoadingState, PageHeading } from '../components/FeedbackMessage';
import { useAuth } from '../context/AuthContext';
import { api, getErrorMessage } from '../services/api';

export default function SupportPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    api.get(`/customer-support/user/${encodeURIComponent(user._id)}`)
      .then(({ data }) => { if (active) setTickets(Array.isArray(data) ? data : []); })
      .catch(reason => { if (active) setError(getErrorMessage(reason, 'We could not load your support requests.')); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user._id]);

  const submit = async event => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/customer-support', { subject: subject.trim(), description: description.trim() });
      setTickets(current => [data, ...current]);
      setSubject('');
      setDescription('');
      setSuccess('Your support request has been sent. Keep its reference below for follow-up.');
    } catch (reason) {
      setError(getErrorMessage(reason, 'We could not send your request.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="content-page">
      <PageHeading eyebrow="HERE FOR THE WHOLE JOURNEY" title="How can we help?">Send our team a note about a reservation or a question. Your requests stay linked to your account.</PageHeading>
      <div className="support-layout">
        <section className="form-card">
          <p className="eyebrow">SEND A MESSAGE</p>
          <h2>Tell us what’s on your mind</h2>
          <FeedbackMessage>{error}</FeedbackMessage>
          {success && <FeedbackMessage tone="success">{success}</FeedbackMessage>}
          <form className="stacked-form" onSubmit={submit}>
            <label className="field"><span>Subject</span><input minLength="3" maxLength="100" required value={subject} onChange={event => setSubject(event.target.value)} placeholder="What can we help with?" /></label>
            <label className="field"><span>Message</span><textarea rows="5" minLength="5" maxLength="2000" required value={description} onChange={event => setDescription(event.target.value)} placeholder="Share a few details so we can help." /></label>
            <button className="button button--primary" type="submit" disabled={submitting}>{submitting ? 'Sending…' : 'Send to support'}</button>
          </form>
        </section>
        <aside className="support-aside">
          <span className="support-aside__icon" aria-hidden="true">✳</span>
          <h2>A real person, ready to help.</h2>
          <p>Support tickets are saved to your account. You can come back here to find their references and current status.</p>
          <div className="support-hours"><span>YOUR ACCOUNT</span><strong>{user.email}</strong></div>
        </aside>
      </div>
      <section className="support-history">
        <div className="section-heading"><div><p className="eyebrow">YOUR MESSAGES</p><h2>Support history</h2></div></div>
        {loading && <LoadingState label="Loading support history…" />}
        {!loading && !tickets.length && <p className="muted-copy">No support requests yet.</p>}
        {tickets.map(ticket => (
          <article className="support-ticket" key={ticket._id}>
            <div><strong>{ticket.subject}</strong><p>{ticket.description}</p></div>
            <div className="support-ticket__meta"><span>{ticket.status || 'open'}</span><small>Ref. {ticket._id}</small></div>
          </article>
        ))}
      </section>
    </div>
  );
}
