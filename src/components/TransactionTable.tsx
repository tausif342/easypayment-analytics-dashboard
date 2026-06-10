// ─── Easy Payment Analytics Dashboard — TransactionTable Component ──────────

import React, { useMemo, useState } from 'react';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, ArrowUpDown } from 'lucide-react';
import type { Transaction, TransactionStatus, SortState, SortableColumn, SortDirection, DashboardTheme } from '../types';
import { STATUS_LABELS, STATUS_COLORS, METHOD_LABELS, formatDate } from '../utils';
import { useDashboard } from '../context/DashboardProvider';

// ─── Status badge ──────────────────────────────────────────────────────────

function StatusBadge({ status, theme }: { status: TransactionStatus; theme: DashboardTheme }) {
  const c = STATUS_COLORS[status];
  const bg = theme.isDark ? c.darkBg : c.bg;
  const color = theme.isDark ? c.darkText : c.text;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '2px 10px',
        borderRadius: 9999,
        fontSize: 12,
        fontWeight: 600,
        background: bg,
        color,
        whiteSpace: 'nowrap',
      }}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

// ─── Sort icon ─────────────────────────────────────────────────────────────

function SortIcon({ column, sort, theme }: { column: SortableColumn; sort: SortState; theme: DashboardTheme }) {
  if (sort.column !== column) return <ArrowUpDown size={14} style={{ opacity: 0.3 }} />;
  return sort.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />;
}

// ─── Main component ────────────────────────────────────────────────────────

export interface TransactionTableProps {
  /** Override transactions from context. */
  transactions?: Transaction[];
  /** Custom theme. */
  theme?: DashboardTheme;
  /** Rows per page. */
  pageSize?: number;
  /** Currency symbol. */
  currencySymbol?: string;
}

export function TransactionTable({
  transactions: txProp,
  theme: themeProp,
  pageSize = 10,
  currencySymbol = '৳',
}: TransactionTableProps) {
  const { transactions: ctxTx, theme: ctxTheme } = useDashboard();
  const transactions = txProp ?? ctxTx;
  const theme = themeProp ?? ctxTheme;

  const [sort, setSort] = useState<SortState>({ column: 'date', direction: 'desc' });
  const [page, setPage] = useState(0);

  // Sort
  const sorted = useMemo(() => {
    const copy = [...transactions];
    copy.sort((a, b) => {
      let cmp = 0;
      switch (sort.column) {
        case 'date':
          cmp = a.createdAt.localeCompare(b.createdAt);
          break;
        case 'amount':
          cmp = a.amount - b.amount;
          break;
        case 'status':
          cmp = a.status.localeCompare(b.status);
          break;
        case 'method':
          cmp = a.method.localeCompare(b.method);
          break;
      }
      return sort.direction === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [transactions, sort]);

  // Paginate
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paginated = sorted.slice(page * pageSize, (page + 1) * pageSize);

  const toggleSort = (col: SortableColumn) => {
    setSort(prev =>
      prev.column === col
        ? { column: col, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { column: col, direction: 'desc' },
    );
    setPage(0);
  };

  const headerStyle: React.CSSProperties = {
    padding: '10px 12px',
    fontSize: 12,
    fontWeight: 600,
    color: theme.text,
    opacity: 0.6,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    borderBottom: `2px solid ${theme.border}`,
    cursor: 'pointer',
    userSelect: 'none',
    whiteSpace: 'nowrap',
  };

  const cellStyle: React.CSSProperties = {
    padding: '10px 12px',
    fontSize: 13,
    color: theme.text,
    borderBottom: `1px solid ${theme.border}`,
  };

  const sortableCols: { key: SortableColumn; label: string }[] = [
    { key: 'date', label: 'Date' },
    { key: 'amount', label: 'Amount' },
    { key: 'status', label: 'Status' },
    { key: 'method', label: 'Method' },
  ];

  return (
    <div style={{ background: theme.cardBg, border: `1px solid ${theme.border}`, borderRadius: 12, overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '16px 20px', borderBottom: `1px solid ${theme.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: theme.text }}>Recent Transactions</h3>
        <span style={{ fontSize: 12, color: theme.text, opacity: 0.5 }}>{sorted.length} total</span>
      </div>

      {/* Table container — scrollable on mobile */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600 }}>
          <thead>
            <tr>
              <th style={headerStyle}>Order ID</th>
              {sortableCols.map(col => (
                <th key={col.key} style={headerStyle} onClick={() => toggleSort(col.key)}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    {col.label}
                    <SortIcon column={col.key} sort={sort} theme={theme} />
                  </span>
                </th>
              ))}
              <th style={headerStyle}>Description</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ ...cellStyle, textAlign: 'center', padding: 32, opacity: 0.5 }}>
                  No transactions found
                </td>
              </tr>
            ) : (
              paginated.map(tx => (
                <tr key={tx.id} style={{ transition: 'background 0.15s' }}>
                  <td style={cellStyle}>
                    <span style={{ fontFamily: 'monospace', fontSize: 12, opacity: 0.8 }}>{tx.orderId}</span>
                  </td>
                  <td style={cellStyle}>{formatDate(tx.createdAt, 'MMM d, HH:mm')}</td>
                  <td style={{ ...cellStyle, fontWeight: 600 }}>
                    {currencySymbol}{tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td style={cellStyle}>
                    <StatusBadge status={tx.status} theme={theme} />
                  </td>
                  <td style={cellStyle}>
                    <span style={{ fontSize: 12, fontWeight: 500 }}>{METHOD_LABELS[tx.method] || tx.method}</span>
                  </td>
                  <td style={{ ...cellStyle, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {tx.description ?? '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ padding: '12px 20px', borderTop: `1px solid ${theme.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: theme.text, opacity: 0.5 }}>
            Page {page + 1} of {totalPages}
          </span>
          <div style={{ display: 'flex', gap: 4 }}>
            <button
              disabled={page === 0}
              onClick={() => setPage(p => p - 1)}
              style={{
                padding: '6px 10px',
                borderRadius: 6,
                border: `1px solid ${theme.border}`,
                background: theme.cardBg,
                color: theme.text,
                cursor: page === 0 ? 'not-allowed' : 'pointer',
                opacity: page === 0 ? 0.3 : 1,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              disabled={page >= totalPages - 1}
              onClick={() => setPage(p => p + 1)}
              style={{
                padding: '6px 10px',
                borderRadius: 6,
                border: `1px solid ${theme.border}`,
                background: theme.cardBg,
                color: theme.text,
                cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer',
                opacity: page >= totalPages - 1 ? 0.3 : 1,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
