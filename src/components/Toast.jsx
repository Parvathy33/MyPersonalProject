import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Toast() {
  const { toast } = useStore();
  if (!toast) return null;

  return (
    <div className="toast" role="status" aria-live="polite">
      <CheckCircle2 size={17} color="var(--accent-gold)" />
      <span>{toast.message}</span>
    </div>
  );
}
