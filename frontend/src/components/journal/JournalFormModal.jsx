import { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { EMOTION_SUGGESTIONS } from '../../utils/constants';
import { formatCurrency, getErrorMessage, toDateInputValue } from '../../utils/format';

export function JournalFormModal({
  open,
  onClose,
  onSubmit,
  initialEntry,
  trades = [],
  currency = 'USD',
}) {
  const [form, setForm] = useState({
    date: toDateInputValue(new Date()),
    title: '',
    setup: '',
    notes: '',
    emotions: [],
    mistakes: '',
    lessonsLearned: '',
    rating: 3,
    linkedTrades: [],
  });
  const [customEmotion, setCustomEmotion] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setCustomEmotion('');
    if (initialEntry) {
      setForm({
        date: toDateInputValue(initialEntry.date),
        title: initialEntry.title || '',
        setup: initialEntry.setup || '',
        notes: initialEntry.notes || '',
        emotions: initialEntry.emotions || [],
        mistakes: initialEntry.mistakes || '',
        lessonsLearned: initialEntry.lessonsLearned || '',
        rating: initialEntry.rating || 3,
        linkedTrades: (initialEntry.linkedTrades || []).map((t) => (typeof t === 'string' ? t : t._id)),
      });
    } else {
      setForm({
        date: toDateInputValue(new Date()),
        title: '',
        setup: '',
        notes: '',
        emotions: [],
        mistakes: '',
        lessonsLearned: '',
        rating: 3,
        linkedTrades: [],
      });
    }
  }, [open, initialEntry]);

  const toggleEmotion = (tag) => {
    setForm((prev) => {
      const exists = prev.emotions.includes(tag);
      if (exists) return { ...prev, emotions: prev.emotions.filter((e) => e !== tag) };
      if (prev.emotions.length >= 10) return prev;
      return { ...prev, emotions: [...prev.emotions, tag] };
    });
  };

  const addCustomEmotion = () => {
    const clean = customEmotion.trim();
    if (!clean || form.emotions.includes(clean) || form.emotions.length >= 10) return;
    setForm((prev) => ({ ...prev, emotions: [...prev.emotions, clean] }));
    setCustomEmotion('');
  };

  const toggleTrade = (id) => {
    setForm((prev) => ({
      ...prev,
      linkedTrades: prev.linkedTrades.includes(id)
        ? prev.linkedTrades.filter((t) => t !== id)
        : [...prev.linkedTrades, id],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setSaving(true);
      await onSubmit({
        ...form,
        date: new Date(`${form.date}T12:00:00Z`).toISOString(),
        rating: Number(form.rating),
      });
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialEntry ? 'Edit Journal Entry' : 'New Trading Journal Entry'}
      subtitle="Reflect on your setups, mindset, mistakes, and lessons learned."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-loss/30 bg-loss/10 px-3.5 py-2.5 text-xs text-loss">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="label-text">Title *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Disciplined breakout execution"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Date *</label>
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
              className="input-field"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Trading Setup</label>
            <textarea
              rows={2}
              value={form.setup}
              onChange={(e) => setForm((p) => ({ ...p, setup: e.target.value }))}
              placeholder="Market structure, trigger, confluence..."
              className="input-field resize-none"
            />
          </div>
          <div>
            <label className="label-text">Discipline Rating (1–5)</label>
            <div className="flex items-center gap-2 pt-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, rating: n }))}
                  className={`h-9 w-9 rounded-lg border text-sm font-semibold transition ${
                    form.rating >= n
                      ? 'border-brand-500 bg-brand-600 text-white'
                      : 'border-line bg-surface-elevated text-ink-muted hover:text-ink'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="label-text">Emotions & Decision State</label>
          <div className="flex flex-wrap gap-1.5">
            {EMOTION_SUGGESTIONS.map((tag) => {
              const active = form.emotions.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleEmotion(tag)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                    active
                      ? 'border-brand-500 bg-brand-600/20 text-brand-400'
                      : 'border-line bg-surface-elevated text-ink-secondary hover:text-ink'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              value={customEmotion}
              onChange={(e) => setCustomEmotion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustomEmotion();
                }
              }}
              placeholder="Add custom emotion tag..."
              className="input-field py-1.5 text-xs"
            />
            <Button size="sm" variant="secondary" onClick={addCustomEmotion}>
              Add
            </Button>
          </div>
        </div>

        <div>
          <label className="label-text">Daily Trading Notes</label>
          <textarea
            rows={3}
            value={form.notes}
            onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
            placeholder="What happened during the session? Key observations..."
            className="input-field resize-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Mistakes Made</label>
            <textarea
              rows={2}
              value={form.mistakes}
              onChange={(e) => setForm((p) => ({ ...p, mistakes: e.target.value }))}
              placeholder="Moved stop loss, chased entry, oversized..."
              className="input-field resize-none"
            />
          </div>
          <div>
            <label className="label-text">Lessons Learned</label>
            <textarea
              rows={2}
              value={form.lessonsLearned}
              onChange={(e) => setForm((p) => ({ ...p, lessonsLearned: e.target.value }))}
              placeholder="Key rule or takeaway for next session..."
              className="input-field resize-none"
            />
          </div>
        </div>

        {trades.length > 0 && (
          <div>
            <label className="label-text">Link Recorded Trades ({form.linkedTrades.length} selected)</label>
            <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-xl border border-line bg-surface-elevated/40 p-2.5">
              {trades.map((t) => {
                const checked = form.linkedTrades.includes(t._id);
                return (
                  <label
                    key={t._id}
                    className={`flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition ${
                      checked ? 'bg-brand-600/15 text-ink' : 'hover:bg-surface-elevated text-ink-secondary'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleTrade(t._id)}
                        className="rounded border-line text-brand-600 focus:ring-brand-500"
                      />
                      <span className="font-semibold text-ink">{t.instrument}</span>
                      <span>{t.direction}</span>
                      <span className="text-ink-muted">{toDateInputValue(t.entryDate)}</span>
                    </span>
                    <span
                      className={`num font-medium ${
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
                  </label>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2.5 border-t border-line pt-4">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : initialEntry ? 'Save Entry' : 'Create Entry'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
