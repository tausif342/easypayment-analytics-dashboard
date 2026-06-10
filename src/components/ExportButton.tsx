// ─── Easy Payment Analytics Dashboard — ExportButton Component ──────────────

import React, { useCallback } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import type { Transaction, DashboardTheme } from '../types';
import { exportToCSV } from '../utils';
import { useDashboard } from '../context/DashboardProvider';

export interface ExportButtonProps {
  /** Override transactions from context. */
  transactions?: Transaction[];
  /** Custom theme. */
  theme?: DashboardTheme;
  /** Custom filename for the exported CSV. */
  filename?: string;
  /** Optional label override. */
  label?: string;
  /** Currency symbol. */
  currencySymbol?: string;
}

export function ExportButton({
  transactions: txProp,
  theme: themeProp,
  filename = 'easypayment-transactions.csv',
  label = 'Export CSV',
}: ExportButtonProps) {
  const { transactions: ctxTx, theme: ctxTheme } = useDashboard();
  const transactions = txProp ?? ctxTx;
  const theme = themeProp ?? ctxTheme;

  const handleExport = useCallback(() => {
    if (transactions.length === 0) return;
    exportToCSV(transactions, filename);
  }, [transactions, filename]);

  const disabled = transactions.length === 0;

  return (
    <button
      onClick={handleExport}
      disabled={disabled}
      type="button"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '8px 16px',
        borderRadius: 8,
        border: `1px solid ${theme.border}`,
        background: theme.cardBg,
        color: disabled ? theme.text : theme.colors[0],
        fontSize: 13,
        fontWeight: 500,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.4 : 1,
        transition: 'background 0.15s, border-color 0.15s',
      }}
    >
      <Download size={15} />
      {label}
      <span style={{ fontSize: 11, opacity: 0.6 }}>({transactions.length})</span>
    </button>
  );
}
