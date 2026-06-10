// ─── Easy Payment Analytics Dashboard — DateRangeFilter Component ───────────

import React, { useCallback } from 'react';
import { Calendar, ChevronDown } from 'lucide-react';
import type { PresetRange, DateRange, DashboardTheme } from '../types';
import { presetToDateRange } from '../utils';
import { useDashboard } from '../context/DashboardProvider';

const PRESETS: { key: PresetRange; label: string }[] = [
  { key: '7d', label: 'Last 7 Days' },
  { key: '30d', label: 'Last 30 Days' },
  { key: '90d', label: 'Last 90 Days' },
  { key: '1y', label: 'Last Year' },
  { key: 'custom', label: 'Custom' },
];

export interface DateRangeFilterProps {
  /** Custom theme. */
  theme?: DashboardTheme;
  /** Called when the date range changes. */
  onChange?: (range: DateRange) => void;
}

export function DateRangeFilter({ theme: themeProp, onChange }: DateRangeFilterProps) {
  const { dateRange, setDateRange, theme: ctxTheme } = useDashboard();
  const theme = themeProp ?? ctxTheme;

  const [open, setOpen] = React.useState(false);
  const [customFrom, setCustomFrom] = React.useState('');
  const [customTo, setCustomTo] = React.useState('');

  const selectPreset = useCallback(
    (preset: PresetRange) => {
      if (preset === 'custom') {
        setOpen(true);
        return;
      }
      const computed = presetToDateRange(preset);
      setDateRange(computed);
      onChange?.(computed);
      setOpen(false);
    },
    [setDateRange, onChange],
  );

  const applyCustom = useCallback(() => {
    if (!customFrom || !customTo) return;
    const range: DateRange = {
      preset: 'custom',
      from: new Date(customFrom),
      to: new Date(customTo),
    };
    setDateRange(range);
    onChange?.(range);
    setOpen(false);
  }, [customFrom, customTo, setDateRange, onChange]);

  const currentLabel = PRESETS.find(p => p.key === dateRange.preset)?.label ?? 'Select Range';

  const buttonStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '8px 16px',
    borderRadius: 8,
    border: `1px solid ${theme.border}`,
    background: theme.cardBg,
    color: theme.text,
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'border-color 0.15s, box-shadow 0.15s',
  };

  const presetBtnStyle = (active: boolean): React.CSSProperties => ({
    display: 'block',
    width: '100%',
    padding: '8px 14px',
    border: 'none',
    background: active ? `${theme.colors[0]}18` : 'transparent',
    color: active ? theme.colors[0] : theme.text,
    fontSize: 13,
    fontWeight: active ? 600 : 400,
    textAlign: 'left',
    cursor: 'pointer',
    borderRadius: 6,
  });

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button style={buttonStyle} onClick={() => setOpen(o => !o)} type="button">
        <Calendar size={15} />
        {currentLabel}
        <ChevronDown size={14} style={{ opacity: 0.5 }} />
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 40 }}
            onClick={() => setOpen(false)}
          />
          {/* Dropdown */}
          <div
            style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              marginTop: 4,
              background: theme.cardBg,
              border: `1px solid ${theme.border}`,
              borderRadius: 10,
              boxShadow: theme.isDark ? '0 8px 32px rgba(0,0,0,0.5)' : '0 8px 32px rgba(0,0,0,0.12)',
              padding: 8,
              zIndex: 50,
              minWidth: 200,
            }}
          >
            {PRESETS.filter(p => p.key !== 'custom').map(p => (
              <button
                key={p.key}
                style={presetBtnStyle(dateRange.preset === p.key)}
                onClick={() => selectPreset(p.key)}
                type="button"
              >
                {p.label}
              </button>
            ))}

            {/* Custom range inputs */}
            <div style={{ borderTop: `1px solid ${theme.border}`, marginTop: 6, paddingTop: 10, paddingLeft: 6, paddingRight: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: theme.text, opacity: 0.6 }}>Custom Range</span>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <input
                  type="date"
                  value={customFrom}
                  onChange={e => setCustomFrom(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '6px 8px',
                    borderRadius: 6,
                    border: `1px solid ${theme.border}`,
                    background: theme.background,
                    color: theme.text,
                    fontSize: 12,
                  }}
                />
                <input
                  type="date"
                  value={customTo}
                  onChange={e => setCustomTo(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '6px 8px',
                    borderRadius: 6,
                    border: `1px solid ${theme.border}`,
                    background: theme.background,
                    color: theme.text,
                    fontSize: 12,
                  }}
                />
              </div>
              <button
                onClick={applyCustom}
                disabled={!customFrom || !customTo}
                style={{
                  marginTop: 8,
                  width: '100%',
                  padding: '7px 12px',
                  borderRadius: 6,
                  border: 'none',
                  background: (!customFrom || !customTo) ? `${theme.colors[0]}44` : theme.colors[0],
                  color: '#FFF',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: (!customFrom || !customTo) ? 'not-allowed' : 'pointer',
                }}
                type="button"
              >
                Apply
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
