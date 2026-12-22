import React from 'react';

export function FeedbackMessage({ children, tone = 'error' }) {
  if (!children) return null;
  return <p className={`feedback-message feedback-message--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>{children}</p>;
}

export function LoadingState({ label = 'Loading…' }) {
  return <div className="loading-state" role="status"><span className="spinner" aria-hidden="true" />{label}</div>;
}

export function PageHeading({ eyebrow, title, children }) {
  return (
    <div className="page-heading">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>
      {children && <p className="page-intro">{children}</p>}
    </div>
  );
}
