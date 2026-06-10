// ─── Easy Payment Analytics Dashboard — PaymentMethodPieChart Component ─────

import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { PieChart as PieChartIcon } from 'lucide-react';
import type { MethodDistribution, DashboardTheme, PaymentMethod } from '../types';
import { METHOD_COLORS, formatCurrency, formatPercent } from '../utils';
import { useDashboard } from '../context/DashboardProvider';

interface MethodTooltipProps {
  active?: boolean;
  payload?: { payload: MethodDistribution }[];
  currencySymbol: string;
  theme: DashboardTheme;
}

function MethodTooltip({ active, payload, currencySymbol, theme }: MethodTooltipProps) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div
      style={{
        background: theme.cardBg,
        border: `1px solid ${theme.border}`,
        borderRadius: 8,
        padding: '10px 14px',
        boxShadow: theme.isDark ? '0 4px 16px rgba(0,0,0,0.4)' : '0 4px 16px rgba(0,0,0,0.1)',
      }}
    >
      <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: theme.text }}>{d.name}</p>
      <p style={{ margin: '4px 0 0', fontSize: 12, color: theme.text, opacity: 0.7 }}>
        {d.count} txns &middot; {formatCurrency(d.amount, currencySymbol)}
      </p>
      <p style={{ margin: '2px 0 0', fontSize: 12, fontWeight: 600, color: METHOD_COLORS[d.method] || theme.colors[0] }}>
        {formatPercent(d.percentage)}
      </p>
    </div>
  );
}

function renderLegend({
  payload,
  theme,
}: {
  payload?: { value?: string; color?: string }[];
  theme: DashboardTheme;
}) {
  if (!payload) return null;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px', justifyContent: 'center', marginTop: 8 }}>
      {payload.map((entry, i) => (
        <div key={entry.value ?? i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 3, background: entry.color ?? '#999', display: 'inline-block' }} />
          <span style={{ fontSize: 12, color: theme.text, opacity: 0.75 }}>{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

export interface PaymentMethodPieChartProps {
  /** Override data from context. */
  data?: MethodDistribution[];
  /** Custom theme. */
  theme?: DashboardTheme;
  /** Chart height in pixels. */
  height?: number;
  /** Custom colour map. */
  colorMap?: Partial<Record<PaymentMethod, string>>;
  /** Currency symbol. */
  currencySymbol?: string;
}

export function PaymentMethodPieChart({
  data: dataProp,
  theme: themeProp,
  height = 360,
  colorMap,
  currencySymbol = '৳',
}: PaymentMethodPieChartProps) {
  const { methodDistribution, theme: contextTheme } = useDashboard();
  const data = dataProp ?? methodDistribution;
  const theme = themeProp ?? contextTheme;

  const getColor = (method: PaymentMethod, idx: number): string => {
    if (colorMap?.[method]) return colorMap[method]!;
    return METHOD_COLORS[method] || theme.colors[idx % theme.colors.length];
  };

  if (data.length === 0) {
    return (
      <div style={{
        background: theme.cardBg,
        border: `1px solid ${theme.border}`,
        borderRadius: 12,
        padding: 24,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height,
        color: theme.text,
        opacity: 0.5,
      }}>
        No payment method data available
      </div>
    );
  }

  const chartData = data.map(d => ({
    ...d,
    color: getColor(d.method, data.indexOf(d)),
  }));

  return (
    <div style={{ background: theme.cardBg, border: `1px solid ${theme.border}`, borderRadius: 12, padding: '20px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: `${theme.colors[2]}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: theme.colors[2] }}>
          <PieChartIcon size={16} />
        </div>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: theme.text }}>Payment Methods</h3>
      </div>

      <ResponsiveContainer width="100%" height={height - 60}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="count"
            nameKey="name"
            cx="50%"
            cy="45%"
            innerRadius="45%"
            outerRadius="75%"
            paddingAngle={2}
            strokeWidth={0}
          >
            {chartData.map((entry, idx) => (
              <Cell key={entry.method} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<MethodTooltip currencySymbol={currencySymbol} theme={theme} />} />
          <Legend
            content={({ payload }) => renderLegend({ payload, theme })}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
