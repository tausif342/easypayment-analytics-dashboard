// ─── Easy Payment Analytics Dashboard — TransactionVolumeChart Component ───

import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import type { VolumeDataPoint, DashboardTheme } from '../types';
import { formatNumber } from '../utils';
import { useDashboard } from '../context/DashboardProvider';

interface VolumeTooltipProps {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
  theme: DashboardTheme;
}

function VolumeTooltip({ active, payload, label, theme }: VolumeTooltipProps) {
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
      <p style={{ margin: 0, fontSize: 12, color: theme.text, opacity: 0.6 }}>{label}</p>
      <p style={{ margin: '4px 0 0', fontSize: 15, fontWeight: 700, color: theme.colors[1] }}>
        {formatNumber(payload[0].value)} transactions
      </p>
    </div>
  );
}

export interface TransactionVolumeChartProps {
  /** Override data from context. */
  data?: VolumeDataPoint[];
  /** Custom theme. */
  theme?: DashboardTheme;
  /** Chart height in pixels. */
  height?: number;
  /** Bar color. */
  color?: string;
}

export function TransactionVolumeChart({
  data: dataProp,
  theme: themeProp,
  height = 320,
  color,
}: TransactionVolumeChartProps) {
  const { volumeData, theme: contextTheme } = useDashboard();
  const data = dataProp ?? volumeData;
  const theme = themeProp ?? contextTheme;
  const mainColor = color ?? theme.colors[1];

  // Thin out labels if there are too many to avoid crowding
  const chartData = useMemo(() => {
    if (data.length <= 30) return data;
    const step = Math.ceil(data.length / 25);
    return data.map((d, i) => (i % step === 0 ? d : { ...d, label: '' }));
  }, [data]);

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
        No volume data available
      </div>
    );
  }

  return (
    <div style={{ background: theme.cardBg, border: `1px solid ${theme.border}`, borderRadius: 12, padding: '20px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: `${mainColor}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: mainColor }}>
          <BarChart3 size={16} />
        </div>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: theme.text }}>Transaction Volume</h3>
      </div>

      <ResponsiveContainer width="100%" height={height - 60}>
        <BarChart data={chartData} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={theme.border} vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: theme.text, fontSize: 11, opacity: 0.6 }}
            axisLine={{ stroke: theme.border }}
            tickLine={false}
            interval={0}
            angle={-30}
            textAnchor="end"
            height={50}
          />
          <YAxis
            tick={{ fill: theme.text, fontSize: 11, opacity: 0.6 }}
            axisLine={false}
            tickLine={false}
            width={50}
          />
          <Tooltip content={<VolumeTooltip theme={theme} />} />
          <Bar
            dataKey="count"
            fill={mainColor}
            radius={[4, 4, 0, 0]}
            maxBarSize={40}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
