import React from 'react';
import type { Basis } from '../lib/chat.ts';
import { explain } from '../lib/chat.ts';

export const Advice: React.FC<{ basis: Basis }> = ({ basis }) => {
  const { headline, body } = explain(basis);
  return <>
    <p className="text-lg font-bold mb-1">{headline}</p>
    <p>{body}</p>
    <p className="mt-2">Please confirm with the plan which services and doctors are in its network before you enroll.</p>
  </>;
};
