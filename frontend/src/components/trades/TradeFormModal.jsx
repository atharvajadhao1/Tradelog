import { useEffect, useMemo, useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { MARKET_TYPES, DIRECTIONS, STATUSES } from '../../utils/constants';
import { formatCurrency, getErrorMessage, toDateTimeInputValue } from '../../utils/format';

const EMPTY_FORM = {
  instrument: '',
  marketType: 'Stocks',
  direction: 'Buy',
  status: 'Closed',
  entryPrice: '',
  exitPrice: '',
  quantity: '',
  entryDate: toDateTimeInputValue(new Date()),
  exitDate: toDateTimeInputValue(new Date()),
  stopLoss: '',
  targetPrice: '',
  strategy: '',
  fees: '0',
  notes: '',
};

export function TradeFormModal({ open, onClose, onSubmit, initialTrade, currency = 'USD' }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    if (initialTrade) {
      setForm({
        instrument: initialTrade.instrument || '',
        marketType: initialTrade.marketType || 'Stocks',
        direction: initialTrade.direction || 'Buy',
        status: initialTrade.status || 'Open',
        entryPrice: initialTrade.entryPrice ?? '',
        exitPrice: initialTrade.exitPrice ?? '',
        quantity: initialTrade.quantity ?? '',
        entryDate: toDateTimeInputValue(initialTrade.entryDate),
        exitDate: toDateTimeInputValue(initialTrade.exitDate || initialTrade.entryDate),
        stopLoss: initialTrade.stopLoss ?? '',
        targetPrice: initialTrade.targetPrice ?? '',
        strategy: initialTrade.strategy || '',
        fees: initialTrade.fees ?? '0',
        notes: initialTrade.notes || '',
      });
    } else {
      const now = toDateTimeInputValue(new Date());
      setForm({ ...EMPTY_FORM, entryDate: now, exitDate: now });
    }
  }, [open, initialTrade]);

  const preview = useMemo(() => {
    const entry = Number(form.entryPrice);
    const exit = Number(form.exitPrice);
    const qty = Number(form.quantity);
    const fees = Number(form.fees || 0);
    const sl = form.stopLoss !== '' ? Number(form.stopLoss) : null;
    const tp = form.targetPrice !== '' ? Number(form.targetPrice) : null;

    let netPnl = null;
    if (form.status === 'Closed' && entry > 0 && exit > 0 && qty > 0) {
      const gross = form.direction === 'Sell' ? (entry - exit) * qty : (exit - entry) * qty;
      netPnl = gross - fees;
    }

    let risk = null;
    let rr = null;
    if (entry > 0 && qty > 0 && sl !== null && sl >= 0) {
      const diff = Math.abs(entry - sl);
      if (diff > 0) {
        risk = diff * qty;
        if (tp !== null && tp >= 0) {
          rr = Math.abs(tp - entry) / diff;
        }
      }
    }
    return { netPnl, risk, rr };
  }, [form]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.status === 'Closed' && !form.exitPrice) {
      setError('Exit price is required when trade status is Closed.');
      return;
    }

    const payload = {
      instrument: form.instrument.trim().toUpperCase(),
      marketType: form.marketType,
      direction: form.direction,
      status: form.status,
      entryPrice: Number(form.entryPrice),
      quantity: Number(form.quantity),
      entryDate: new Date(form.entryDate).toISOString(),
      exitPrice: form.status === 'Closed' ? Number(form.exitPrice) : null,
      exitDate: form.status === 'Closed' && form.exitDate ? new Date(form.exitDate).toISOString() : null,
      stopLoss: form.stopLoss !== '' ? Number(form.stopLoss) : null,
      targetPrice: form.targetPrice !== '' ? Number(form.targetPrice) : null,
      strategy: form.strategy.trim(),
      fees: Number(form.fees || 0),
      notes: form.notes.trim(),
    };

    try {
      setSaving(true);
      await onSubmit(payload);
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
      title={initialTrade ? 'Edit Trade' : 'Record New Trade'}
      subtitle="P&L, Risk Amount, and Planned R:R are verified and saved server-side."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-loss/30 bg-loss/10 px-3.5 py-2.5 text-xs text-loss">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="label-text">Instrument *</label>
            <input
              name="instrument"
              required
              placeholder="AAPL, BTCUSDT, NIFTY..."
              value={form.instrument}
              onChange={handleChange}
              className="input-field uppercase"
            />
          </div>
          <div>
            <label className="label-text">Market Type</label>
            <select
              name="marketType"
              value={form.marketType}
              onChange={handleChange}
              className="input-field"
            >
              {MARKET_TYPES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Strategy</label>
            <input
              name="strategy"
              placeholder="e.g. Breakout, Pullback"
              value={form.strategy}
              onChange={handleChange}
              className="input-field"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label className="label-text">Direction *</label>
            <select
              name="direction"
              value={form.direction}
              onChange={handleChange}
              className="input-field"
            >
              {DIRECTIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Status *</label>
            <select name="status" value={form.status} onChange={handleChange} className="input-field">
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Quantity *</label>
            <input
              name="quantity"
              type="number"
              step="any"
              min="0.000001"
              required
              value={form.quantity}
              onChange={handleChange}
              className="input-field num"
              placeholder="10"
            />
          </div>
          <div>
            <label className="label-text">Fees & Charges</label>
            <input
              name="fees"
              type="number"
              step="any"
              min="0"
              value={form.fees}
              onChange={handleChange}
              className="input-field num"
              placeholder="0.00"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Entry Price *</label>
            <input
              name="entryPrice"
              type="number"
              step="any"
              min="0.000001"
              required
              value={form.entryPrice}
              onChange={handleChange}
              className="input-field num"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="label-text">
              Exit Price {form.status === 'Closed' ? '*' : '(optional while open)'}
            </label>
            <input
              name="exitPrice"
              type="number"
              step="any"
              min="0.000001"
              required={form.status === 'Closed'}
              disabled={form.status === 'Open'}
              value={form.status === 'Open' ? '' : form.exitPrice}
              onChange={handleChange}
              className="input-field num disabled:opacity-50"
              placeholder={form.status === 'Open' ? 'Open position' : '0.00'}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Entry Date & Time *</label>
            <input
              name="entryDate"
              type="datetime-local"
              required
              value={form.entryDate}
              onChange={handleChange}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Exit Date & Time</label>
            <input
              name="exitDate"
              type="datetime-local"
              disabled={form.status === 'Open'}
              value={form.status === 'Open' ? '' : form.exitDate}
              onChange={handleChange}
              className="input-field disabled:opacity-50"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Stop Loss (for Risk calculation)</label>
            <input
              name="stopLoss"
              type="number"
              step="any"
              min="0"
              value={form.stopLoss}
              onChange={handleChange}
              className="input-field num"
              placeholder="Optional"
            />
          </div>
          <div>
            <label className="label-text">Target Price (for R:R calculation)</label>
            <input
              name="targetPrice"
              type="number"
              step="any"
              min="0"
              value={form.targetPrice}
              onChange={handleChange}
              className="input-field num"
              placeholder="Optional"
            />
          </div>
        </div>

        {/* Live Calculation Preview */}
        <div className="grid grid-cols-3 gap-3 rounded-xl border border-line bg-surface-elevated/60 p-3.5 text-center">
          <div>
            <p className="text-[11px] text-ink-muted">Est. Net P&L</p>
            <p
              className={`num mt-0.5 text-sm font-semibold ${
                preview.netPnl === null
                  ? 'text-ink-muted'
                  : preview.netPnl >= 0
                  ? 'text-profit'
                  : 'text-loss'
              }`}
            >
              {preview.netPnl === null ? 'Open' : formatCurrency(preview.netPnl, currency, { signed: true })}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-ink-muted">Planned Risk</p>
            <p className="num mt-0.5 text-sm font-semibold text-ink">
              {preview.risk !== null ? formatCurrency(preview.risk, currency) : '—'}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-ink-muted">Planned R:R</p>
            <p className="num mt-0.5 text-sm font-semibold text-brand-400">
              {preview.rr !== null ? `1 : ${preview.rr.toFixed(2)}` : '—'}
            </p>
          </div>
        </div>

        <div>
          <label className="label-text">Notes</label>
          <textarea
            name="notes"
            rows={3}
            value={form.notes}
            onChange={handleChange}
            placeholder="Setup rationale, execution quality, market conditions..."
            className="input-field resize-none"
          />
        </div>

        <div className="flex justify-end gap-2.5 border-t border-line pt-4">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : initialTrade ? 'Save Changes' : 'Add Trade'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
