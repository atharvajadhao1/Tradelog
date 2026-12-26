/**
 * Escapes a single cell for safe RFC-4180 CSV export.
 * Defends against spreadsheet formula injection (CWE-1236) by prefixing
 * values starting with =, +, -, @, \t, or \r with a single quote.
 */
function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  let str = value instanceof Date ? value.toISOString() : String(value);

  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }

  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function tradesToCsv(trades) {
  const headers = [
    'ID',
    'Instrument',
    'Market Type',
    'Direction',
    'Status',
    'Entry Price',
    'Exit Price',
    'Quantity',
    'Fees',
    'Gross P&L',
    'Net P&L',
    'Outcome',
    'Stop Loss',
    'Target Price',
    'Risk Amount',
    'Planned R:R',
    'Realized R',
    'Strategy',
    'Entry Date',
    'Exit Date',
    'Notes',
  ];

  const rows = trades.map((t) => [
    t._id,
    t.instrument,
    t.marketType,
    t.direction,
    t.status,
    t.entryPrice,
    t.exitPrice ?? '',
    t.quantity,
    t.fees,
    t.grossPnl,
    t.netPnl,
    t.outcome,
    t.stopLoss ?? '',
    t.targetPrice ?? '',
    t.riskAmount ?? '',
    t.riskRewardRatio ?? '',
    t.realizedR ?? '',
    t.strategy || '',
    t.entryDate,
    t.exitDate || '',
    t.notes || '',
  ]);

  const lines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(','));
  return lines.join('\r\n');
}

module.exports = { escapeCsvCell, tradesToCsv };
