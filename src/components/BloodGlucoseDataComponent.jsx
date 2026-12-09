import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceArea, ReferenceLine, Scatter,
} from 'recharts';
import { Droplet, Eye, EyeOff, AlertCircle, RefreshCw, ArrowDown, ArrowUp, CheckCircle2, AlertTriangle } from 'lucide-react';
import { getBloodGlucoseData } from '../lib/api';
import DataModal from './ui/Modal';
import DayDrillDownBanner from './vitals/DayDrillDownBanner';
import { useVitalLocalDateRange } from '../hooks/useVitalLocalDateRange';
import { formatDayLabel } from '../utils/vitalDateRange';

// ── Units & clinical zones ────────────────────────────────────────────────
// API values are mmol/L. 1 mmol/L glucose ≈ 18.016 mg/dL.
const MGDL_PER_MMOL = 18.016;
const UNIT_KEY = 'bg_unit';

// Thresholds in mmol/L (standard CGM consensus bands; target 3.9–7.8 for non-diabetic range)
const LOW = 3.9;
const TARGET_HIGH = 7.8;
const HIGH = 11.1;

// Status palette (fixed): critical / good / warning / serious. Always paired with icon + label.
const ZONES = {
  low:      { label: 'Low',      color: '#dc3c3d', Icon: ArrowDown },
  normal:   { label: 'In range', color: '#0aac23', Icon: CheckCircle2 },
  elevated: { label: 'Elevated', color: '#fbb315', Icon: AlertTriangle },
  high:     { label: 'High',     color: '#f18a59', Icon: ArrowUp },
};

function zoneOf(mmol) {
  if (mmol == null || !Number.isFinite(mmol)) return null;
  if (mmol < LOW) return 'low';
  if (mmol <= TARGET_HIGH) return 'normal';
  if (mmol <= HIGH) return 'elevated';
  return 'high';
}

const toUnit = (mmol, unit) => (mmol == null ? null : unit === 'mgdl' ? mmol * MGDL_PER_MMOL : mmol);
const fmtVal = (mmol, unit) => {
  const v = toUnit(mmol, unit);
  if (v == null || !Number.isFinite(v)) return '—';
  return unit === 'mgdl' ? Math.round(v).toString() : v.toFixed(1);
};
const unitLabel = (unit) => (unit === 'mgdl' ? 'mg/dL' : 'mmol/L');

const isDailyRow = (row) => row && typeof row.day === 'string' && 'avg_blood_glucose' in row;

const parseLocal = (s) => {
  // "2026-11-30T08:05:00" (no TZ) → local time
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
};

const fmtTime = (ms) => new Date(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
const fmtDateTime = (ms) => new Date(ms).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
const fmtShortDay = (day) => {
  const m = String(day).match(/^(\d{4})-(\d{2})-(\d{2})/);
  const d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(day);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

// ── Small pieces ──────────────────────────────────────────────────────────

function ZoneBadge({ zone, darkMode, size = 'sm' }) {
  if (!zone) return null;
  const z = ZONES[zone];
  const { Icon } = z;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold ${size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-1'}`}
      style={{ background: `${z.color}1f`, color: darkMode ? '#f3f4f6' : '#1f2937' }}
    >
      <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} style={{ color: z.color }} />
      {z.label}
    </span>
  );
}

function StatTile({ label, value, sub, darkMode }) {
  return (
    <div className={`rounded-xl px-3 py-2.5 ${darkMode ? 'bg-gray-900/40' : 'bg-gray-50'}`}
      style={{ border: `1px solid ${darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'}` }}>
      <div className={`text-[11px] ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{label}</div>
      <div className={`text-lg font-semibold tabular-nums ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>{value}</div>
      {sub && <div className={`text-[10px] ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{sub}</div>}
    </div>
  );
}

/** Stacked time-in-range bar with legend (labels + %; never color alone). */
function TimeInRange({ counts, total, darkMode }) {
  if (!total) return null;
  const order = ['low', 'normal', 'elevated', 'high'];
  return (
    <div>
      <div className="flex h-2.5 w-full overflow-hidden rounded-full gap-[2px]" role="img"
        aria-label={order.map(k => `${ZONES[k].label} ${Math.round((counts[k] / total) * 100)}%`).join(', ')}>
        {order.filter(k => counts[k] > 0).map(k => (
          <div key={k} style={{ width: `${(counts[k] / total) * 100}%`, background: ZONES[k].color }} className="h-full first:rounded-l-full last:rounded-r-full" />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        {order.map(k => {
          const { Icon } = ZONES[k];
          return (
            <span key={k} className={`inline-flex items-center gap-1 text-[11px] ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              <Icon className="w-3 h-3" style={{ color: ZONES[k].color }} />
              {ZONES[k].label}
              <span className="font-semibold tabular-nums">{Math.round((counts[k] / total) * 100)}%</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

// ── Tooltips ──────────────────────────────────────────────────────────────

function tooltipBox(darkMode) {
  return `rounded-lg px-3 py-2 text-xs shadow-lg border ${darkMode ? 'bg-gray-900 border-gray-700 text-gray-100' : 'bg-white border-gray-200 text-gray-800'}`;
}

function ReadingTooltip({ active, payload, darkMode, unit }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className={tooltipBox(darkMode)}>
      <div className={darkMode ? 'text-gray-400' : 'text-gray-500'}>{fmtDateTime(p.t)}</div>
      <div className="mt-0.5 flex items-center gap-2">
        <span className="text-base font-semibold tabular-nums">{fmtVal(p.mmol, unit)}</span>
        <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>{unitLabel(unit)}</span>
      </div>
      <div className="mt-1"><ZoneBadge zone={p.zone} darkMode={darkMode} /></div>
      {p.risk && <div className={`mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Risk level: <span className="font-medium">{p.risk}</span></div>}
    </div>
  );
}

function DailyTooltip({ active, payload, darkMode, unit }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className={tooltipBox(darkMode)}>
      <div className="font-medium">{formatDayLabel(p.day)}</div>
      <div className="mt-1 grid grid-cols-[auto_auto] gap-x-3 gap-y-0.5 tabular-nums">
        <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Average</span><span className="font-semibold">{fmtVal(p.avgMmol, unit)} {unitLabel(unit)}</span>
        <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Lowest</span><span>{fmtVal(p.minMmol, unit)}</span>
        <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Highest</span><span>{fmtVal(p.maxMmol, unit)}</span>
      </div>
      <div className="mt-1"><ZoneBadge zone={p.zone} darkMode={darkMode} /></div>
      <div className={`mt-1 text-[10px] ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Click to view readings</div>
    </div>
  );
}

// ── Charts ────────────────────────────────────────────────────────────────

function useAxisColors(darkMode) {
  return {
    grid: darkMode ? '#303030' : '#e7e7e7',
    tick: darkMode ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.45)',
    surface: darkMode ? '#1f2937' : '#ffffff',
    line: darkMode ? '#9ca3af' : '#6b7280',
    band: '#0aac23',
    rangeBar: darkMode ? 'rgba(156,163,175,0.35)' : 'rgba(107,114,128,0.22)',
  };
}

function yDomain(valuesMmol, unit) {
  const lo = Math.min(3.0, ...valuesMmol.filter(Number.isFinite)) - 0.3;
  const hi = Math.max(9.0, ...valuesMmol.filter(Number.isFinite)) + 0.5;
  const a = toUnit(Math.max(0, lo), unit), b = toUnit(hi, unit);
  return unit === 'mgdl' ? [Math.floor(a / 10) * 10, Math.ceil(b / 10) * 10] : [Math.floor(a), Math.ceil(b)];
}

function ZoneDot({ cx, cy, payload, surface, r = 4 }) {
  if (cx == null || cy == null || !payload?.zone) return null;
  return <circle cx={cx} cy={cy} r={r} fill={ZONES[payload.zone].color} stroke={surface} strokeWidth={2} />;
}

function IntradayChart({ data, unit, darkMode, height = 240, compact = false }) {
  const c = useAxisColors(darkMode);
  const rows = useMemo(() => data.map(d => ({ ...d, v: toUnit(d.mmol, unit) })), [data, unit]);
  const domain = yDomain(data.map(d => d.mmol), unit);
  const showDots = rows.length <= 150;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={rows} margin={{ top: 8, right: 8, left: compact ? -28 : -12, bottom: 0 }}>
        {!compact && <CartesianGrid stroke={c.grid} vertical={false} />}
        <ReferenceArea y1={toUnit(LOW, unit)} y2={toUnit(TARGET_HIGH, unit)} fill={c.band} fillOpacity={darkMode ? 0.12 : 0.08} stroke="none" ifOverflow="hidden" />
        <ReferenceLine y={toUnit(LOW, unit)} stroke={ZONES.low.color} strokeDasharray="4 4" strokeOpacity={0.6}
          label={compact ? undefined : { value: fmtVal(LOW, unit), position: 'right', fontSize: 10, fill: c.tick }} />
        <ReferenceLine y={toUnit(TARGET_HIGH, unit)} stroke={ZONES.elevated.color} strokeDasharray="4 4" strokeOpacity={0.7}
          label={compact ? undefined : { value: fmtVal(TARGET_HIGH, unit), position: 'right', fontSize: 10, fill: c.tick }} />
        <XAxis dataKey="t" type="number" scale="time" domain={['dataMin', 'dataMax']} tickFormatter={fmtTime}
          tick={{ fontSize: 10, fill: c.tick }} tickLine={false} axisLine={{ stroke: c.grid }} minTickGap={40} hide={compact} />
        <YAxis domain={domain} tick={{ fontSize: 10, fill: c.tick }} tickLine={false} axisLine={false} width={44} hide={compact}
          allowDecimals={unit !== 'mgdl'} />
        <Tooltip content={<ReadingTooltip darkMode={darkMode} unit={unit} />} cursor={{ stroke: c.tick, strokeDasharray: '3 3' }} />
        <Line type="monotone" dataKey="v" stroke={c.line} strokeWidth={2} isAnimationActive={false}
          dot={showDots ? (p) => <ZoneDot key={p.index} {...p} surface={c.surface} r={compact ? 3 : 4} /> : false}
          activeDot={(p) => <ZoneDot key="active" {...p} surface={c.surface} r={6} />} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

function DailyRangeChart({ data, unit, darkMode, height = 240, compact = false, onDayClick }) {
  const c = useAxisColors(darkMode);
  const rows = useMemo(() => data.map(d => ({
    ...d,
    range: [toUnit(d.minMmol, unit), toUnit(d.maxMmol, unit)],
    avg: toUnit(d.avgMmol, unit),
  })), [data, unit]);
  const domain = yDomain(data.flatMap(d => [d.minMmol, d.maxMmol]), unit);
  const handleClick = (e) => {
    const day = e?.activePayload?.[0]?.payload?.day;
    if (day && onDayClick) onDayClick(day);
  };
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={rows} margin={{ top: 8, right: 8, left: compact ? -28 : -12, bottom: 0 }} onClick={handleClick}
        style={{ cursor: onDayClick ? 'pointer' : 'default' }}>
        {!compact && <CartesianGrid stroke={c.grid} vertical={false} />}
        <ReferenceArea y1={toUnit(LOW, unit)} y2={toUnit(TARGET_HIGH, unit)} fill={c.band} fillOpacity={darkMode ? 0.12 : 0.08} stroke="none" ifOverflow="hidden" />
        <ReferenceLine y={toUnit(LOW, unit)} stroke={ZONES.low.color} strokeDasharray="4 4" strokeOpacity={0.6} />
        <ReferenceLine y={toUnit(TARGET_HIGH, unit)} stroke={ZONES.elevated.color} strokeDasharray="4 4" strokeOpacity={0.7} />
        <XAxis dataKey="day" tickFormatter={fmtShortDay} tick={{ fontSize: 10, fill: c.tick }} tickLine={false}
          axisLine={{ stroke: c.grid }} minTickGap={16} hide={compact} />
        <YAxis domain={domain} tick={{ fontSize: 10, fill: c.tick }} tickLine={false} axisLine={false} width={44} hide={compact}
          allowDecimals={unit !== 'mgdl'} />
        <Tooltip content={<DailyTooltip darkMode={darkMode} unit={unit} />} cursor={{ fill: darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }} />
        <Bar dataKey="range" fill={c.rangeBar} radius={4} maxBarSize={compact ? 14 : 22} isAnimationActive={false} />
        <Scatter dataKey="avg" isAnimationActive={false}
          shape={(p) => <ZoneDot {...p} surface={c.surface} r={compact ? 3.5 : 5} />} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

// ── Main component ────────────────────────────────────────────────────────

const PERIOD_FILTERS = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: '7 days' },
  { id: 'month', label: '30 days' },
  { id: 'custom', label: 'Custom' },
];

const BloodGlucoseDataComponent = ({ darkMode, selectedUserId, dateRange, onBloodGlucoseDataUpdate, onLoadingStateChange }) => {
  const [rawData, setRawData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [unit, setUnit] = useState(() => localStorage.getItem(UNIT_KEY) || 'mmol');
  const { localDateRange, setLocalDateRange, drillToDay, exitDayDrill } = useVitalLocalDateRange(dateRange);

  const cacheRef = useRef(new Map());
  const reqRef = useRef(0);

  // Parent callbacks are often inline arrows; keep them in refs so they never retrigger effects.
  const onUpdateRef = useRef(onBloodGlucoseDataUpdate);
  const onLoadingRef = useRef(onLoadingStateChange);
  useEffect(() => { onUpdateRef.current = onBloodGlucoseDataUpdate; onLoadingRef.current = onLoadingStateChange; });

  useEffect(() => { localStorage.setItem(UNIT_KEY, unit); }, [unit]);
  useEffect(() => { onLoadingRef.current?.(loading); }, [loading]);

  const fetchData = useCallback(async (force = false) => {
    const reqId = ++reqRef.current;
    let date = null, range = null;
    if (localDateRange?.customRange && localDateRange?.date) {
      date = String(localDateRange.date).slice(0, 10);
    } else {
      range = localDateRange?.period === 'week' ? '7d' : localDateRange?.period === 'month' ? '30d' : '24h';
    }
    const key = `${selectedUserId || 'self'}-${date || range}`;
    const cached = cacheRef.current.get(key);
    if (!force && cached && Date.now() - cached.ts < 5 * 60 * 1000) {
      setRawData(cached.data); setError(null); setLoading(false);
      onUpdateRef.current?.(cached.data);
      return;
    }
    setLoading(true); setError(null);
    try {
      const data = await getBloodGlucoseData(selectedUserId, date, range);
      if (reqId !== reqRef.current) return;
      const sorted = [...(data || [])].sort((a, b) =>
        isDailyRow(a) ? String(a.day).localeCompare(String(b.day)) : new Date(a.date) - new Date(b.date));
      cacheRef.current.set(key, { data: sorted, ts: Date.now() });
      setRawData(sorted);
      onUpdateRef.current?.(sorted);
    } catch {
      if (reqId !== reqRef.current) return;
      setError('Failed to load blood glucose data.');
      setRawData([]);
    } finally {
      if (reqId === reqRef.current) setLoading(false);
    }
  }, [selectedUserId, localDateRange?.customRange, localDateRange?.date, localDateRange?.period]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Normalise both response shapes
  const isDaily = rawData.length > 0 && isDailyRow(rawData[0]);

  const readings = useMemo(() => {
    if (isDaily) return [];
    return rawData
      .map(r => {
        const d = parseLocal(r.date);
        const mmol = Number(r.blood_glucose);
        if (!d || !Number.isFinite(mmol)) return null;
        return { t: d.getTime(), mmol, zone: zoneOf(mmol), risk: r.risk_level || null, device: r.device_id };
      })
      .filter(Boolean);
  }, [rawData, isDaily]);

  const daily = useMemo(() => {
    if (!isDaily) return [];
    return rawData
      .map(r => {
        const avgMmol = Number(r.avg_blood_glucose);
        if (!Number.isFinite(avgMmol)) return null;
        const minMmol = Number.isFinite(Number(r.min_blood_glucose)) ? Number(r.min_blood_glucose) : avgMmol;
        const maxMmol = Number.isFinite(Number(r.max_blood_glucose)) ? Number(r.max_blood_glucose) : avgMmol;
        return { day: r.day, avgMmol, minMmol, maxMmol, zone: zoneOf(avgMmol) };
      })
      .filter(Boolean);
  }, [rawData, isDaily]);

  const stats = useMemo(() => {
    if (isDaily) {
      if (!daily.length) return null;
      const avg = daily.reduce((s, d) => s + d.avgMmol, 0) / daily.length;
      return {
        latest: daily[daily.length - 1].avgMmol,
        latestLabel: `Avg on ${fmtShortDay(daily[daily.length - 1].day)}`,
        avg,
        min: Math.min(...daily.map(d => d.minMmol)),
        max: Math.max(...daily.map(d => d.maxMmol)),
        count: daily.length,
        countLabel: 'Days',
      };
    }
    if (!readings.length) return null;
    const vals = readings.map(r => r.mmol);
    const counts = { low: 0, normal: 0, elevated: 0, high: 0 };
    readings.forEach(r => { counts[r.zone] += 1; });
    const last = readings[readings.length - 1];
    return {
      latest: last.mmol,
      latestLabel: fmtDateTime(last.t),
      latestRisk: last.risk,
      avg: vals.reduce((a, b) => a + b, 0) / vals.length,
      min: Math.min(...vals),
      max: Math.max(...vals),
      count: readings.length,
      countLabel: 'Readings',
      counts,
    };
  }, [isDaily, daily, readings]);

  const periodLabel = useMemo(() => {
    if (localDateRange?.customRange && localDateRange?.date) return formatDayLabel(localDateRange.date);
    if (localDateRange?.period === 'week') return 'Last 7 days · daily range';
    if (localDateRange?.period === 'month') return 'Last 30 days · daily range';
    return 'Last 24 hours';
  }, [localDateRange]);

  const latestZone = stats ? zoneOf(stats.latest) : null;
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';
  const cardBase = `rounded-xl md:rounded-2xl shadow-lg border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`;

  const unitToggle = (
    <div className={`inline-flex p-0.5 rounded-lg text-[11px] font-medium ${darkMode ? 'bg-gray-900/60' : 'bg-gray-100'}`} role="group" aria-label="Glucose unit">
      {[['mmol', 'mmol/L'], ['mgdl', 'mg/dL']].map(([id, label]) => (
        <button key={id} onClick={() => setUnit(id)} aria-pressed={unit === id}
          className={`px-2 py-1 rounded-md transition-colors ${unit === id
            ? (darkMode ? 'bg-gray-700 text-white' : 'bg-white text-gray-900 shadow-sm')
            : muted}`}>
          {label}
        </button>
      ))}
    </div>
  );

  const chart = (height, compact) => (
    isDaily
      ? <DailyRangeChart data={daily} unit={unit} darkMode={darkMode} height={height} compact={compact} onDayClick={drillToDay} />
      : <IntradayChart data={readings} unit={unit} darkMode={darkMode} height={height} compact={compact} />
  );

  const hasData = isDaily ? daily.length > 0 : readings.length > 0;

  return (
    <div className={`${cardBase} p-5`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${darkMode ? 'bg-rose-900/30' : 'bg-rose-50'}`}>
            <Droplet className={`w-5 h-5 ${darkMode ? 'text-rose-400' : 'text-rose-600'}`} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className={`font-semibold text-sm ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>Blood Glucose</h3>
              <ZoneBadge zone={latestZone} darkMode={darkMode} />
            </div>
            <p className={`text-xs mt-0.5 ${muted}`}>{periodLabel}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-right">
            <div className={`text-2xl font-bold tabular-nums ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
              {stats ? fmtVal(stats.latest, unit) : '—'}
              <span className={`text-xs font-normal ml-1 ${muted}`}>{unitLabel(unit)}</span>
            </div>
            {stats && <div className={`text-[10px] ${muted}`}>{stats.latestLabel}</div>}
          </div>
          <button onClick={() => setShowDetails(v => !v)} aria-label="Show blood glucose details"
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-black/5 hover:bg-black/10'}`}>
            {showDetails ? <EyeOff className={`w-4 h-4 ${muted}`} /> : <Eye className={`w-4 h-4 ${muted}`} />}
          </button>
        </div>
      </div>

      <DayDrillDownBanner dateRange={localDateRange} onBack={exitDayDrill} darkMode={darkMode} accentClass="text-rose-600" />

      {/* Body */}
      {loading && !hasData ? (
        <div className={`h-[140px] rounded-lg animate-pulse ${darkMode ? 'bg-gray-700/50' : 'bg-gray-100'}`} />
      ) : error ? (
        <div className={`flex items-center gap-2 p-3 rounded-lg text-sm ${darkMode ? 'bg-red-900/20 text-red-300' : 'bg-red-50 text-red-700'}`}>
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={() => fetchData(true)} className="underline font-medium">Retry</button>
        </div>
      ) : !hasData ? (
        <div className={`flex flex-col items-center justify-center py-8 text-center ${muted}`}>
          <Droplet className="w-8 h-8 mb-2 opacity-40" />
          <p className="text-sm">No blood glucose readings for this period</p>
        </div>
      ) : (
        <>
          {chart(140, true)}
          <div className="mt-3">
            {!isDaily && stats?.counts
              ? <TimeInRange counts={stats.counts} total={stats.count} darkMode={darkMode} />
              : <p className={`text-[10px] text-center ${muted}`}>Bars show each day's lowest–highest reading; the dot is the daily average. Click a day to view readings.</p>}
          </div>
        </>
      )}

      {/* Detail modal */}
      <DataModal isOpen={showDetails} onClose={() => setShowDetails(false)} title="Blood Glucose Details" darkMode={darkMode} maxWidthClass="max-w-3xl">
        <div className="space-y-5">
          {/* Filter bar (one row, above the chart) */}
          <div className={`flex flex-col md:flex-row gap-3 justify-between items-start md:items-center p-3 rounded-xl ${darkMode ? 'bg-gray-900/50' : 'bg-gray-50'}`}>
            <div className={`flex items-center gap-1 p-1 rounded-lg ${darkMode ? 'bg-white/5' : 'bg-white'} border ${darkMode ? 'border-white/10' : 'border-black/10'}`}>
              {PERIOD_FILTERS.map(f => {
                const active = (f.id === 'custom' && localDateRange?.customRange) ||
                  (!localDateRange?.customRange && (localDateRange?.period || 'today') === f.id);
                return (
                  <button key={f.id}
                    onClick={() => f.id === 'custom'
                      ? setLocalDateRange({ ...localDateRange, customRange: true })
                      : setLocalDateRange({ period: f.id, customRange: false })}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${active ? 'bg-rose-600 text-white' : muted}`}>
                    {f.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2">
              {localDateRange?.customRange && (
                <input type="date" value={localDateRange?.date || ''}
                  onChange={(e) => setLocalDateRange({ ...localDateRange, customRange: true, date: e.target.value })}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs outline-none ${darkMode ? 'bg-gray-900 border-gray-700 text-gray-200' : 'bg-white border-gray-200 text-gray-700'}`} />
              )}
              {unitToggle}
              <button onClick={() => fetchData(true)} disabled={loading} aria-label="Refresh"
                className={`p-1.5 rounded-lg disabled:opacity-50 ${darkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-200 text-gray-600'}`}>
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          <DayDrillDownBanner dateRange={localDateRange} onBack={exitDayDrill} darkMode={darkMode} accentClass="text-rose-600" />

          {!hasData ? (
            <div className={`py-12 text-center text-sm ${muted}`}>{loading ? 'Loading…' : error || 'No readings for this period'}</div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <StatTile label={isDaily ? 'Average (period)' : 'Average'} value={fmtVal(stats.avg, unit)} sub={unitLabel(unit)} darkMode={darkMode} />
                <StatTile label="Lowest" value={fmtVal(stats.min, unit)} sub={unitLabel(unit)} darkMode={darkMode} />
                <StatTile label="Highest" value={fmtVal(stats.max, unit)} sub={unitLabel(unit)} darkMode={darkMode} />
                <StatTile label={stats.countLabel} value={stats.count} darkMode={darkMode} />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className={`text-xs font-medium ${muted}`}>
                    {isDaily ? 'Daily glucose range' : 'Glucose over time'} ({unitLabel(unit)})
                  </p>
                  <span className={`inline-flex items-center gap-1.5 text-[11px] ${muted}`}>
                    <span className="inline-block w-3 h-2.5 rounded-sm" style={{ background: 'rgba(10,172,35,0.18)' }} />
                    Target {fmtVal(LOW, unit)}–{fmtVal(TARGET_HIGH, unit)}
                  </span>
                </div>
                {chart(260, false)}
              </div>

              {!isDaily && stats.counts && (
                <div>
                  <p className={`text-xs font-medium mb-2 ${muted}`}>Time in range</p>
                  <TimeInRange counts={stats.counts} total={stats.count} darkMode={darkMode} />
                </div>
              )}

              {/* Table view */}
              <div>
                <p className={`text-xs font-medium mb-2 ${muted}`}>{isDaily ? 'Daily summary' : 'Readings'}</p>
                <div className={`max-h-64 overflow-y-auto rounded-lg border ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                  <table className="w-full text-xs">
                    <thead className={`sticky top-0 ${darkMode ? 'bg-gray-800 text-gray-400' : 'bg-gray-50 text-gray-500'}`}>
                      {isDaily ? (
                        <tr><th className="text-left px-3 py-2 font-medium">Day</th><th className="text-right px-3 py-2 font-medium">Avg</th><th className="text-right px-3 py-2 font-medium">Low</th><th className="text-right px-3 py-2 font-medium">High</th><th className="text-right px-3 py-2 font-medium">Status</th></tr>
                      ) : (
                        <tr><th className="text-left px-3 py-2 font-medium">Time</th><th className="text-right px-3 py-2 font-medium">Glucose</th><th className="text-right px-3 py-2 font-medium">Status</th><th className="text-right px-3 py-2 font-medium">Risk</th></tr>
                      )}
                    </thead>
                    <tbody className={`divide-y ${darkMode ? 'divide-gray-700 text-gray-200' : 'divide-gray-100 text-gray-700'}`}>
                      {isDaily
                        ? [...daily].reverse().map(d => (
                          <tr key={d.day} onClick={() => drillToDay(d.day)} className={`cursor-pointer ${darkMode ? 'hover:bg-gray-700/40' : 'hover:bg-gray-50'}`}>
                            <td className="px-3 py-2">{formatDayLabel(d.day)}</td>
                            <td className="px-3 py-2 text-right tabular-nums font-semibold">{fmtVal(d.avgMmol, unit)}</td>
                            <td className="px-3 py-2 text-right tabular-nums">{fmtVal(d.minMmol, unit)}</td>
                            <td className="px-3 py-2 text-right tabular-nums">{fmtVal(d.maxMmol, unit)}</td>
                            <td className="px-3 py-2 text-right"><ZoneBadge zone={d.zone} darkMode={darkMode} /></td>
                          </tr>
                        ))
                        : [...readings].reverse().map((r, i) => (
                          <tr key={`${r.t}-${i}`}>
                            <td className="px-3 py-2">{fmtDateTime(r.t)}</td>
                            <td className="px-3 py-2 text-right tabular-nums font-semibold">{fmtVal(r.mmol, unit)}</td>
                            <td className="px-3 py-2 text-right"><ZoneBadge zone={r.zone} darkMode={darkMode} /></td>
                            <td className={`px-3 py-2 text-right ${muted}`}>{r.risk || '—'}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <p className={`text-[11px] leading-relaxed ${muted}`}>
                Ranges: Low &lt; {fmtVal(LOW, unit)}, in range {fmtVal(LOW, unit)}–{fmtVal(TARGET_HIGH, unit)}, elevated up to {fmtVal(HIGH, unit)}, high above {fmtVal(HIGH, unit)} {unitLabel(unit)}.
                Device readings are estimates and not a substitute for a finger-stick or lab test.
              </p>
            </>
          )}
        </div>
      </DataModal>
    </div>
  );
};

export default BloodGlucoseDataComponent;
