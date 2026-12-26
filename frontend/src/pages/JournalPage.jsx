import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Plus, Search, Pencil, Trash2, Star, Link2 } from 'lucide-react';
import { journalApi } from '../api/journalApi';
import { tradeApi } from '../api/tradeApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { JournalFormModal } from '../components/journal/JournalFormModal';
import { formatCurrency, formatDate, getErrorMessage } from '../utils/format';

export function JournalPage() {
  const { currency } = useAuth();
  const toast = useToast();

  const [entries, setEntries] = useState([]);
  const [trades, setTrades] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [deletingEntry, setDeletingEntry] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [jRes, tRes] = await Promise.all([
        journalApi.list(search ? { search } : {}),
        tradeApi.list({ limit: 100 }),
      ]);
      setEntries(jRes.entries);
      setTrades(tRes.trades);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (payload) => {
    if (editingEntry) {
      await journalApi.update(editingEntry._id, payload);
      toast.success('Journal entry updated.');
    } else {
      await journalApi.create(payload);
      toast.success('Journal entry created.');
    }
    setEditingEntry(null);
    await loadData();
  };

  const handleDelete = async () => {
    if (!deletingEntry) return;
    try {
      setDeleting(true);
      await journalApi.remove(deletingEntry._id);
      toast.success('Journal entry deleted.');
      setDeletingEntry(null);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Trading Journal</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Capture setups, mindset, mistakes, and lessons linked directly to your executions.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingEntry(null);
            setFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          New Entry
        </Button>
      </div>

      <Card padding="p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted" />
          <input
            placeholder="Search journal titles, setups, lessons..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
      </Card>

      {error && <ErrorBanner message={error} onRetry={loadData} />}

      {loading ? (
        <Spinner label="Loading journal entries..." />
      ) : entries.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No journal entries yet"
          description="Documenting your emotional state and setup quality builds lasting trading consistency."
          action={
            <Button
              onClick={() => {
                setEditingEntry(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" /> Write First Entry
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {entries.map((entry) => (
            <Card key={entry._id} className="flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-ink-muted">
                      <span>{formatDate(entry.date)}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 text-amber-500">
                        <Star className="h-3.5 w-3.5 fill-amber-500" />
                        {entry.rating}/5
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-ink">{entry.title}</h3>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingEntry(entry);
                        setFormOpen(true);
                      }}
                      className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-elevated hover:text-brand-400"
                      title="Edit entry"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingEntry(entry)}
                      className="rounded-lg p-1.5 text-ink-muted hover:bg-loss/10 hover:text-loss"
                      title="Delete entry"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {entry.emotions?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {entry.emotions.map((tag) => (
                      <Badge key={tag} tone="brand">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}

                {entry.setup && (
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                      Setup
                    </p>
                    <p className="mt-0.5 text-sm text-ink-secondary">{entry.setup}</p>
                  </div>
                )}

                {entry.notes && (
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                      Session Notes
                    </p>
                    <p className="mt-0.5 whitespace-pre-wrap text-sm text-ink">{entry.notes}</p>
                  </div>
                )}

                {(entry.mistakes || entry.lessonsLearned) && (
                  <div className="grid grid-cols-1 gap-3 rounded-xl border border-line bg-surface-elevated/50 p-3 sm:grid-cols-2">
                    {entry.mistakes && (
                      <div>
                        <p className="text-[11px] font-semibold text-loss">Mistakes</p>
                        <p className="mt-0.5 text-xs text-ink-secondary">{entry.mistakes}</p>
                      </div>
                    )}
                    {entry.lessonsLearned && (
                      <div>
                        <p className="text-[11px] font-semibold text-profit">Lessons Learned</p>
                        <p className="mt-0.5 text-xs text-ink-secondary">{entry.lessonsLearned}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {entry.linkedTrades?.length > 0 && (
                <div className="mt-4 border-t border-line pt-3">
                  <p className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                    <Link2 className="h-3.5 w-3.5" /> Linked Trades
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {entry.linkedTrades.map((t) => (
                      <div
                        key={t._id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-elevated px-2.5 py-1 text-[11px]"
                      >
                        <span className="font-semibold text-ink">{t.instrument}</span>
                        <span className="text-ink-muted">{t.direction}</span>
                        <span
                          className={`num font-semibold ${
                            t.status === 'Open'
                              ? 'text-amber-500'
                              : t.netPnl >= 0
                              ? 'text-profit'
                              : 'text-loss'
                          }`}
                        >
                          {t.status === 'Open'
                            ? 'Open'
                            : formatCurrency(t.netPnl, currency, { signed: true })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <JournalFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingEntry(null);
        }}
        onSubmit={handleSave}
        initialEntry={editingEntry}
        trades={trades}
        currency={currency}
      />

      <ConfirmDialog
        open={Boolean(deletingEntry)}
        title="Delete journal entry?"
        description="This journal reflection will be permanently deleted."
        loading={deleting}
        onCancel={() => setDeletingEntry(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
