import { Loader2 } from 'lucide-react';

export function Spinner({ size = 'md', label = '' }) {
  const dims = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6';
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-8 text-ink-muted">
      <Loader2 className={`${dims} animate-spin text-brand-500`} />
      {label && <span className="text-xs">{label}</span>}
    </div>
  );
}

export function PageLoader({ label = 'Loading data...' }) {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <Spinner size="lg" label={label} />
    </div>
  );
}
