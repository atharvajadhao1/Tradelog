import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Download,
  Eye,
  Pencil,
  Trash2,
  ArrowLeftRight,
  RotateCcw,
} from 'lucide-react';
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
import { TradeFormModal } from '../components/trades/TradeFormModal';
import { TradeDetailModal } from '../components/trades/TradeDetailModal';
import { MARKET_TYPES } from '../utils/constants';
import { formatCurrency, formatDate, formatPrice, getErrorMessage } from '../utils/format';

const INITIAL_FILTERS = {
  search: '',
  instrument: '',
  strategy: '',
  marketType: '',
  status: '',
  direction: '',
  startDate: '',
  endDate: '',
};

export function TradesPage() {
  const { currency } = useAuth();
  const toast = useToast();

  const [trades, setTrades] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [meta, setMeta] = useState({ instruments: [], strategies: [] });
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingTrade, setEditingTrade] = useState(null);
  const [viewingTrade, setViewingTrade] = useState(null);
  const [deletingTrade, setDeletingTrade] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const loadMeta = useCallback(async () => {
    try {
      const m = await tradeApi.meta();
      setMeta(m);
    } catch {
      // non-blocking metadata
    }
  }, []);

  const loadTrades = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = { page, limit: 15 };
      Object.entries(filters).forEach(([k, v]) => {
        if (v) params[k] = v;
      });
      const data = await tradeApi.list(params);
      setTrades(data.trades);
      setPagination(data.pagination);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  useEffect(() => {
    loadTrades();
  }, [loadTrades]);

  const handleFilterChange = (key, value) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setPage(1);
    setFilters(INITIAL_FILTERS);
  };

  const handleSave = async (payload) => {
    if (editingTrade) {
      await tradeApi.update(editingTrade._id, payload);
      toast.success('Trade updated successfully.');
    } else {
      await tradeApi.create(payload);
      toast.success('Trade recorded successfully.');
    }
    setEditingTrade(null);
    await Promise.all([loadTrades(), loadMeta()]);
  };

  const handleConfirmDelete = async () => {
    if (!deletingTrade) return;
    try {
      setDeleting(true);
      await tradeApi.remove(deletingTrade._id);
      toast.success('Trade deleted.');
      setDeletingTrade(null);
      await Promise.all([loadTrades(), loadMeta()]);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = async () => {
    try {
      setExporting(true);
      const params = {};
      Object.entries(filters).forEach(([k, v]) => {
        if (v) params[k] = v;
      });
      const blob = await tradeApi.exportCsv(params);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `tradelog-history-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success('Trade history exported to CSV.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'CSV export failed.'));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Trade Log</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Manage open and closed positions with server-verified P&L and R:R metrics.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button variant="secondary" onClick={handleExportCsv} disabled={exporting}>
            <Download className="h-4 w-4" />
            {exporting ? 'Exporting...' : 'Export CSV'}
          </Button>
          <Button
            onClick={() => {
              setEditingTrade(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Trade
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card padding="p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted" />
            <input
              placeholder="Search instrument, strategy, notes..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="input-field pl-9"
            />
          </div>

          <select
            value={filters.instrument}
            onChange={(e) => handleFilterChange('instrument', e.target.value)}
            className="input-field"
          >
            <option value="">All instruments</option>
            {meta.instruments.map((inst) => (
              <option key={inst} value={inst}>
                {inst}
              </option>
            ))}
          </select>

          <select
            value={filters.strategy}
            onChange={(e) => handleFilterChange('strategy', e.target.value)}
            className="input-field"
          >
            <option value="">All strategies</option>
            {meta.strategies.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={filters.marketType}
            onChange={(e) => handleFilterChange('marketType', e.target.value)}
            className="input-field"
          >
            <option value="">All markets</option>
            {MARKET_TYPES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="input-field"
          >
            <option value="">Open & Closed</option>
            <option value="Open">Open only</option>
            <option value="Closed">Closed only</option>
          </select>

          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => handleFilterChange('startDate', e.target.value)}
            className="input-field"
            aria-label="Filter start date"
          />

          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => handleFilterChange('endDate', e.target.value)}
            className="input-field"
            aria-label="Filter end date"
          />

          <Button variant="secondary" onClick={resetFilters}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </Button>
        </div>
      </Card>

      {error && <ErrorBanner message={error} onRetry={loadTrades} />}

      <Card padding="p-0" className="overflow-hidden">
        {loading ? (
          <Spinner label="Loading trades..." />
        ) : trades.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={ArrowLeftRight}
              title="No matching trades found"
              description="Try clearing your filters or record a new trade to start building your history."
              action={
                <Button
                  onClick={() => {
                    setEditingTrade(null);
                    setFormOpen(true);
                  }}
                >
                  <Plus className="h-4 w-4" /> Add Trade
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] text-left text-sm">
                <thead className="border-b border-line bg-surface-elevated/50 text-xs text-ink-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Instrument</th>
                    <th className="px-4 py-3 font-medium">Side</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Entry</th>
                    <th className="px-4 py-3 text-right font-medium">Exit</th>
                    <th className="px-4 py-3 text-right font-medium">Qty</th>
                    <th className="px-4 py-3 font-medium">Strategy</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 text-right font-medium">Net P&L</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {trades.map((trade) => {
                    const isOpen = trade.status === 'Open';
                    return (
                      <tr key={trade._id} className="transition hover:bg-surface-elevated/40">
                        <td className="px-4 py-3">
                          <span className="font-semibold text-ink">{trade.instrument}</span>
                          <span className="block text-[11px] text-ink-muted">{trade.marketType}</span>
                        </td>
                        <td className="px-4 py-3">
                          <Badge tone={trade.direction === 'Buy' ? 'profit' : 'loss'}>
                            {trade.direction}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge tone={isOpen ? 'amber' : 'brand'}>{trade.status}</Badge>
                        </td>
                        <td className="num px-4 py-3 text-right text-ink-secondary">
                          {formatPrice(trade.entryPrice)}
                        </td>
                        <td className="num px-4 py-3 text-right text-ink-secondary">
                          {isOpen ? '—' : formatPrice(trade.exitPrice)}
                        </td>
                        <td className="num px-4 py-3 text-right text-ink-secondary">
                          {trade.quantity}
                        </td>
                        <td className="px-4 py-3 text-xs text-ink-secondary">
                          {trade.strategy || '—'}
                        </td>
                        <td className="px-4 py-3 text-xs text-ink-secondary">
                          {formatDate(trade.entryDate)}
                        </td>
                        <td
                          className={`num px-4 py-3 text-right font-semibold ${
                            isOpen
                              ? 'text-amber-500'
                              : trade.netPnl > 0
                              ? 'text-profit'
                              : trade.netPnl < 0
                              ? 'text-loss'
                              : 'text-ink-secondary'
                          }`}
                        >
                          {isOpen
                            ? 'Open'
                            : formatCurrency(trade.netPnl, currency, { signed: true })}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setViewingTrade(trade)}
                              className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-elevated hover:text-ink"
                              title="View details"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTrade(trade);
                                setFormOpen(true);
                              }}
                              className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-elevated hover:text-brand-400"
                              title="Edit trade"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingTrade(trade)}
                              className="rounded-lg p-1.5 text-ink-muted hover:bg-loss/10 hover:text-loss"
                              title="Delete trade"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-xs text-ink-secondary">
              <span>
                Showing page <strong className="text-ink">{pagination.page}</strong> of{' '}
                <strong className="text-ink">{pagination.pages}</strong> ({pagination.total} trades)
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      <TradeFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingTrade(null);
        }}
        onSubmit={handleSave}
        initialTrade={editingTrade}
        currency={currency}
      />

      <TradeDetailModal
        trade={viewingTrade}
        open={Boolean(viewingTrade)}
        onClose={() => setViewingTrade(null)}
        onEdit={(t) => {
          setEditingTrade(t);
          setFormOpen(true);
        }}
        currency={currency}
      />

      <ConfirmDialog
        open={Boolean(deletingTrade)}
        title="Delete trade?"
        description={`This will permanently remove the ${deletingTrade?.instrument || ''} trade and unlink it from any journal entries.`}
        loading={deleting}
        onCancel={() => setDeletingTrade(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
