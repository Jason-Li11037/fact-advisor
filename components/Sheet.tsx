import React, { useEffect, useRef } from 'react';

/** A panel over the page on small screens. The browser handles focus and the Escape key. */
export const Sheet: React.FC<{ label: string; side: 'left' | 'right'; onClose: () => void; children: React.ReactNode }> = ({ label, side, onClose, children }) => {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={ref} aria-label={label} onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (e.target === ref.current) onClose(); }}
      className={`fixed inset-y-0 m-0 h-full max-h-none max-w-none p-0 ${side === 'left' ? 'left-0 w-72 max-w-[85vw] bg-rail' : 'left-auto right-0 w-full max-w-2xl bg-canvas'}`}>
      {children}
    </dialog>
  );
};
