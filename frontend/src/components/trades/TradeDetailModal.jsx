import { Modal } from '../ui/Modal';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { formatCurrency, formatDateTime, formatPrice } from '../../utils/format';

export function TradeDetailModal({ trade, open, onClose, onEdit, currency = 'USD' }) {
  if (!trade) return null;

  const isOpen = trade.status === 'Open';
  const pnlTone = isOpen ? 'amber' : trade.netPnl > 0 ? 'profit' : trade.netPnl < 0 ? 'loss' : 'neutral';

  const items = [
    ['Market Type', trade.marketType],
    ['Strategy', trade.strategy || 'Untagged'],
    ['Entry Price', formatPrice(trade.entryPrice)],
    ['Exit Price', isOpen ? 'Open Position' : formatPrice(trade.exitPrice)],
    ['Quantity', trade.quantity],
    ['Fees & Charges', formatCurrency(trade.fees, currency)],
    ['Gross P&L', isOpen ? '—' : formatCurrency(trade.grossPnl, currency, { signed: true })],
    ['Net P&L', isOpen ? '—' : formatCurrency(trade.netPnl, currency, { signed: true })],
    ['Stop Loss', formatPrice(trade.stopLoss)],
    ['Target Price', formatPrice(trade.targetPrice)],
    ['Planned Risk', trade.riskAmount !== null ? formatCurrency(trade.riskAmount, currency) : '—'],
    ['Planned R:R', trade.riskRewardRatio !== null ? `1 : ${trade.riskRewardRatio.toFixed(2)}` : '—'],
    ['Realized R', trade.realizedR !== null ? `${trade.realizedR.toFixed(2)}R` : '—'],
    ['Entry Date', formatDateTime(trade.entryDate)],
    ['Exit Date', isOpen ? '—' : formatDateTime(trade.exitDate)],
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`${trade.instrument} · ${trade.direction}`}
      subtitle={`Recorded ${formatDateTime(trade.createdAt || trade.entryDate)}`}
      size="md"
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge tone={trade.direction === 'Buy' ? 'profit' : 'loss'}>{trade.direction}</Badge>
        <Badge tone={isOpen ? 'amber' : 'brand'}>{trade.status}</Badge>
        <Badge tone={pnlTone}>{trade.outcome}</Badge>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map(([label, val]) => (
          <div key={label} className="rounded-xl border border-line bg-surface-elevated/50 p-3">
            <p className="text-[11px] text-ink-muted">{label}</p>
            <p className="num mt-1 text-sm font-medium text-ink">{val}</p>
          </div>
        ))}
      </div>

      {trade.notes && (
        <div className="mt-4 rounded-xl border border-line bg-surface-elevated/50 p-4">
          <p className="mb-1 text-xs font-medium text-ink-secondary">Notes</p>
          <p className="whitespace-pre-wrap text-sm text-ink">{trade.notes}</p>
        </div>
      )}

      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
        {onEdit && (
          <Button
            onClick={() => {
              onClose();
              onEdit(trade);
            }}
          >
            Edit Trade
          </Button>
        )}
      </div>
    </Modal>
  );
}
