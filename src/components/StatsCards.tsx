// ─── Easy Payment Analytics Dashboard — StatsCards Component ───────────────

import React from 'react';
import { DollarSign, CreditCard, CheckCircle, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { DashboardStats, DashboardTheme } from '../types';
import { formatCurrency, formatNumber, formatPercent } from '../utils';
import { useDashboard } from '../context/DashboardProvider';

interface StatCardProps {
  title: string;
  value: string;
  change: number | null;
  icon: React.ReactNode;
  color: string;
  theme: DashboardTheme;
}

function ChangeIndicator({ change }: { change: number | null }) {
  if (change === null) return <span style={{ opacity: 0.4 }}>—</span>;
  const isPositive = change >= 0;
  const Icon = isPositive ? TrendingUp : TrendingDown;
  const color = isPositive ? '#10B981' : '#EF4444';
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, color, fontSize: 12, fontWeight: 600 }}>
      <Icon size={14} />
      {isPositive ? '+' : ''}{change.toFixed(1)}%
    </span>
  );
}

function StatCard({ title, value, change, icon, color, theme }: StatCardProps) {
  return (
    <div
      style={{
        background: theme.cardBg,
        border: `1px solid ${theme.border}`,
        borderRadius: 12,
        padding: '20px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        transition: 'box-shadow 0.2s ease',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Accent bar */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: color, borderRadius: '12px 12px 0 0' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: theme.text, opacity: 0.65 }}>{title}</span>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>
          {icon}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
        <span style={{ fontSize: 26, fontWeight: 700, color: theme.text, lineHeight: 1.2 }}>{value}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <ChangeIndicator change={change} />
        <span style={{ fontSize: 11, color: theme.text, opacity: 0.45 }}>vs prev period</span>
      </div>
    </div>
  );
}

export interface StatsCardsProps {
  /** Override the computed stats. */
  stats?: DashboardStats;
  /** Custom theme override. */
  theme?: DashboardTheme;
  /** Currency symbol. */
  currencySymbol?: string;
}

export function StatsCards({ stats: statsProp, theme: themeProp, currencySymbol = '৳' }: StatsCardsProps) {
  const { stats: contextStats, theme: contextTheme } = useDashboard();
  const stats = statsProp ?? contextStats;
  const theme = themeProp ?? contextTheme;

  if (!stats) return null;

  const cards: StatCardProps[] = [
    {
      title: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue, currencySymbol),
      change: stats.revenueChange,
      icon: <DollarSign size={18} />,
      color: '#10B981',
      theme,
    },
    {
      title: 'Transactions',
      value: formatNumber(stats.totalTransactions),
      change: stats.transactionChange,
      icon: <CreditCard size={18} />,
      color: '#3B82F6',
      theme,
    },
    {
      title: 'Success Rate',
      value: formatPercent(stats.successRate),
      change: stats.successRateChange,
      icon: <CheckCircle size={18} />,
      color: '#8B5CF6',
      theme,
    },
    {
      title: 'Avg. Amount',
      value: formatCurrency(stats.avgAmount, currencySymbol),
      change: stats.avgAmountChange,
      icon: <Minus size={18} />,
      color: '#F59E0B',
      theme,
    },
  ];

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 16,
      }}
    >
      {cards.map(c => (
        <StatCard key={c.title} {...c} />
      ))}
    </div>
  );
}
