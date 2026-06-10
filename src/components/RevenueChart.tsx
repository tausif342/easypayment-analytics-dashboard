// ─── Easy Payment Analytics Dashboard — RevenueChart Component ─────────────

import React, { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import type { RevenueDataPoint, DashboardTheme } from '../types';
import { formatCurrency, formatDate } from '../utils';
import { useDashboard } from '../context/DashboardProvider';

interface CustomTooltipProps {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
  currencySymbol: string;
  theme: DashboardTheme;
}

function CustomTooltip({ active, payload, label, currencySymbol, theme }: CustomTooltipProps) {
  if (!active || !payload?.length || !label) return null;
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
      <p style={{ margin: 0, fontSize: 12, color: theme.text, opacity: 0.6 }}>{formatDate(label, 'MMM d, yyyy')}</p>
      <p style={{ margin: '4px 0 0', fontSize: 15, fontWeight: 700, color: theme.colors[0] }}>
        {formatCurrency(payload[0].value, currencySymbol)}
      </p>
    </div>
  );
}

export interface RevenueChartProps {
  /** Override data from context. */
  data?: RevenueDataPoint[];
  /** Custom theme. */
  theme?: DashboardTheme;
  /** Chart height in pixels. */
  height?: number;
  /** Currency symbol. */
  currencySymbol?: string;
  /** Custom color for the area fill. */
  color?: string;
}

export function RevenueChart({
  data: dataProp,
  theme: themeProp,
  height = 320,
  currencySymbol = '৳',
  color,
}: RevenueChartProps) {
  const { revenueData, theme: contextTheme } = useDashboard();
  const data = dataProp ?? revenueData;
  const theme = themeProp ?? contextTheme;
  const mainColor = color ?? theme.colors[0];

  const chartData = useMemo(
    () =>
      data.map(d => ({
        ...d,
        displayDate: d.date.length > 10 ? d.date : formatDate(d.date, 'MMM d'),
      })),
    [data],
  );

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
        No revenue data available
      </div>
    );
  }

  return (
    <div style={{ background: theme.cardBg, border: `1px solid ${theme.border}`, borderRadius: 12, padding: '20px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: `${mainColor}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: mainColor }}>
          <TrendingUp size={16} />
        </div>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: theme.text }}>Revenue Over Time</h3>
      </div>

      <ResponsiveContainer width="100%" height={height - 60}>
        <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={mainColor} stopOpacity={0.3} />
              <stop offset="100%" stopColor={mainColor} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={theme.border} />
          <XAxis
            dataKey="displayDate"
            tick={{ fill: theme.text, fontSize: 11, opacity: 0.6 }}
            axisLine={{ stroke: theme.border }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: theme.text, fontSize: 11, opacity: 0.6 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => formatCurrency(v, currencySymbol)}
            width={80}
          />
          <Tooltip content={<CustomTooltip currencySymbol={currencySymbol} theme={theme} />} />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke={mainColor}
            strokeWidth={2.5}
            fill="url(#revGradient)"
            dot={false}
            activeDot={{ r: 5, stroke: mainColor, strokeWidth: 2, fill: theme.cardBg }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
