import React from 'react';

/** The product mark: three ranked lines. */
export const Mark: React.FC<{ className?: string }> = ({ className = 'h-7 w-7' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect width="24" height="24" rx="6" fill="var(--accent)" />
    <path d="M6 7.5h12M6 12h8M6 16.5h4.5" stroke="var(--on-accent)" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);
