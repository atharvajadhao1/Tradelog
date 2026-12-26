import { AlertTriangle } from 'lucide-react';
import { Button } from './Button';

export function ErrorBanner({ message, onRetry }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-loss/30 bg-loss/10 px-4 py-3 text-sm text-loss">
      <div className="flex items-center gap-2.5">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        <span>{message || 'Failed to load data.'}</span>
      </div>
      {onRetry && (
        <Button size="sm" variant="dangerOutline" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}
