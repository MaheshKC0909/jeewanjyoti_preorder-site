import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Activity, Heart, RefreshCw, AlertCircle, Clock, ChevronRight, Stethoscope, Waves, Timer } from 'lucide-react';
import { getECGList, getECGById } from '../lib/api';
import DataModal from './ui/Modal';

// ── Helpers ────────────────────────────────────────────────────────────────

/** waveformVoltages arrives as a JSON string ("[2.14, 2.15, ...]"); accept arrays too. */
function parseWaveform(raw) {
  if (Array.isArray(raw)) return raw.map(Number).filter(Number.isFinite);
  if (typeof raw !== 'string' || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(Number).filter(Number.isFinite) : [];
  } catch {
    // Fallback: comma/space separated numbers
    return raw.replace(/[[\]]/g, '').split(/[\s,]+/).map(Number).filter(Number.isFinite);
  }
}

function recordDate(rec) {
  if (rec?.timestamp) {
    // timestamp is epoch milliseconds; tolerate seconds just in case
    const ts = Number(rec.timestamp);
    return new Date(ts < 1e12 ? ts * 1000 : ts);
  }
  return rec?.created_at ? new Date(rec.created_at) : null;
}

function formatDateTime(d) {
  if (!d || isNaN(d)) return '—';
  return d.toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function formatDuration(sec) {
  if (sec == null) return '—';
  const s = Math.round(Number(sec));
  const m = Math.floor(s / 60);
  return m ? `${m}m ${String(s % 60).padStart(2, '0')}s` : `${s}s`;
}

function fmt(v, digits = 0) {
  if (v == null || v === '' || !Number.isFinite(Number(v))) return '—';
  return Number(v).toFixed(digits);
}

function diagnosisTone(text) {
  const t = (text || '').toLowerCase();
  if (!t) return 'neutral';
  if (/(fibrillation|flutter|tachycardia|bradycardia|abnormal|arrhythmia|block|ischemi|elevation|depression|pvc|premature)/.test(t)) {
    return t.includes('sinus') && !/(abnormal|fibrillation|flutter|block)/.test(t) ? 'warn' : 'alert';
  }
  if (t.includes('normal')) return 'good';
  return 'warn';
}

const TONE_CLASSES = {
  good: { light: 'bg-emerald-50 text-emerald-700 border-emerald-200', dark: 'bg-emerald-900/30 text-emerald-300 border-emerald-800' },
  warn: { light: 'bg-amber-50 text-amber-700 border-amber-200', dark: 'bg-amber-900/30 text-amber-300 border-amber-800' },
  alert: { light: 'bg-red-50 text-red-700 border-red-200', dark: 'bg-red-900/30 text-red-300 border-red-800' },
  neutral: { light: 'bg-gray-100 text-gray-600 border-gray-200', dark: 'bg-gray-700 text-gray-300 border-gray-600' },
};

function DiagnosisBadge({ text, darkMode }) {
  const tone = TONE_CLASSES[diagnosisTone(text)];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${darkMode ? tone.dark : tone.light}`}>
      {text || 'No diagnosis'}
    </span>
  );
}

function StatusBadge({ status, darkMode }) {
  if (!status || status === 'completed') return null;
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  );
}

// ── Mini waveform preview (SVG, downsampled) ──────────────────────────────

function WaveformPreview({ samples, darkMode, seconds = 6, duration, height = 90 }) {
  const path = useMemo(() => {
    if (!samples.length) return '';
    const rate = duration ? samples.length / duration : 0;
    const take = rate ? Math.min(samples.length, Math.round(rate * seconds)) : Math.min(samples.length, 1500);
    const slice = samples.slice(0, take);
    const W = 600;
    const step = Math.max(1, Math.floor(slice.length / W));
    const pts = [];
    for (let i = 0; i < slice.length; i += step) pts.push(slice[i]);
    let min = Infinity, max = -Infinity;
    for (const v of pts) { if (v < min) min = v; if (v > max) max = v; }
    const range = max - min || 1;
    return pts.map((v, i) => {
      const x = (i / Math.max(1, pts.length - 1)) * W;
      const y = 100 - ((v - min) / range) * 80 - 10;
      return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
  }, [samples, seconds, duration]);

  if (!path) {
    return (
      <div className={`flex items-center justify-center rounded-lg text-xs ${darkMode ? 'bg-gray-900/50 text-gray-500' : 'bg-gray-50 text-gray-400'}`} style={{ height }}>
        No waveform stored
      </div>
    );
  }

  return (
    <svg viewBox="0 0 600 100" preserveAspectRatio="none" className="w-full rounded-lg"
      style={{ height, background: darkMode ? '#1a0f12' : '#fff5f5' }} aria-label="ECG waveform preview">
      <defs>
        <pattern id="ecgMinor" width="12" height="10" patternUnits="userSpaceOnUse">
          <path d="M12 0H0V10" fill="none" stroke={darkMode ? 'rgba(248,113,113,0.10)' : 'rgba(239,68,68,0.12)'} strokeWidth="0.5" />
        </pattern>
        <pattern id="ecgMajor" width="60" height="50" patternUnits="userSpaceOnUse">
          <rect width="60" height="50" fill="url(#ecgMinor)" />
          <path d="M60 0H0V50" fill="none" stroke={darkMode ? 'rgba(248,113,113,0.22)' : 'rgba(239,68,68,0.25)'} strokeWidth="0.8" />
        </pattern>
      </defs>
      <rect width="600" height="100" fill="url(#ecgMajor)" />
      <path d={path} fill="none" stroke={darkMode ? '#f87171' : '#dc2626'} strokeWidth="1.4" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

// ── Full waveform (canvas on ECG paper, horizontally scrollable) ──────────

const PX_PER_SEC = 125; // horizontal scale: 5 large boxes (25px each) per second
const CANVAS_H = 220;
const MAX_CANVAS_W = 30000;

function FullWaveform({ samples, duration, darkMode }) {
  const canvasRef = useRef(null);
  const rate = duration && samples.length ? samples.length / duration : null;
  const seconds = rate ? samples.length / rate : null;
  const width = Math.min(MAX_CANVAS_W, Math.max(600, seconds ? Math.round(seconds * PX_PER_SEC) : samples.length));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !samples.length) return;
    const dpr = Math.min(window.devicePixelRatio || 1, width * 2 > MAX_CANVAS_W ? 1 : 2);
    canvas.width = width * dpr;
    canvas.height = CANVAS_H * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    ctx.fillStyle = darkMode ? '#1a0f12' : '#fff7f7';
    ctx.fillRect(0, 0, width, CANVAS_H);

    // ECG paper grid: small box 5px, large box 25px
    const minor = darkMode ? 'rgba(248,113,113,0.08)' : 'rgba(239,68,68,0.10)';
    const major = darkMode ? 'rgba(248,113,113,0.22)' : 'rgba(239,68,68,0.28)';
    for (let x = 0; x <= width; x += 5) {
      ctx.strokeStyle = x % 25 === 0 ? major : minor;
      ctx.lineWidth = x % 25 === 0 ? 1 : 0.5;
      ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, CANVAS_H); ctx.stroke();
    }
    for (let y = 0; y <= CANVAS_H; y += 5) {
      ctx.strokeStyle = y % 25 === 0 ? major : minor;
      ctx.lineWidth = y % 25 === 0 ? 1 : 0.5;
      ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(width, y + 0.5); ctx.stroke();
    }

    // Second markers
    if (seconds) {
      ctx.fillStyle = darkMode ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.45)';
      ctx.font = '10px ui-monospace, monospace';
      for (let s = 1; s * PX_PER_SEC < width; s++) ctx.fillText(`${s}s`, s * PX_PER_SEC + 3, CANVAS_H - 4);
    }

    // Trace (robust scaling: ignore extreme 1% outliers)
    const sorted = [...samples].sort((a, b) => a - b);
    const lo = sorted[Math.floor(sorted.length * 0.005)];
    const hi = sorted[Math.ceil(sorted.length * 0.995) - 1];
    const range = hi - lo || 1;
    const pad = CANVAS_H * 0.1;
    const yOf = (v) => {
      const c = Math.min(hi, Math.max(lo, v));
      return CANVAS_H - pad - ((c - lo) / range) * (CANVAS_H - pad * 2);
    };

    ctx.strokeStyle = darkMode ? '#f87171' : '#b91c1c';
    ctx.lineWidth = 1.3;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const n = samples.length;
    for (let i = 0; i < n; i++) {
      const x = (i / Math.max(1, n - 1)) * width;
      const y = yOf(samples[i]);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }, [samples, width, seconds, darkMode]);

  if (!samples.length) {
    return (
      <div className={`flex items-center justify-center rounded-xl h-40 text-sm ${darkMode ? 'bg-gray-900/50 text-gray-500' : 'bg-gray-50 text-gray-400'}`}>
        No waveform data stored for this recording
      </div>
    );
  }

  return (
    <div>
      <div className={`overflow-x-auto rounded-xl border ${darkMode ? 'border-gray-700' : 'border-red-100'}`}>
        <canvas ref={canvasRef} style={{ width, height: CANVAS_H, display: 'block' }} />
      </div>
      <p className={`mt-2 text-[11px] ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
        {samples.length.toLocaleString()} samples
        {rate ? ` · ~${Math.round(rate)} Hz · ${PX_PER_SEC}px per second` : ''}
        {width >= MAX_CANVAS_W ? ' · compressed to fit' : ''} · scroll horizontally to view the full trace
      </p>
    </div>
  );
}

// ── Metric tile ────────────────────────────────────────────────────────────

function Metric({ label, value, unit, darkMode }) {
  return (
    <div className={`rounded-lg px-3 py-2 ${darkMode ? 'bg-gray-900/40' : 'bg-gray-50'}`}>
      <div className={`text-[11px] uppercase tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{label}</div>
      <div className={`text-base font-semibold tabular-nums ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
        {value}{value !== '—' && unit ? <span className={`ml-1 text-xs font-normal ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{unit}</span> : null}
      </div>
    </div>
  );
}

function MetricsGrid({ rec, darkMode, full = false }) {
  const items = [
    ['Heart rate', fmt(rec.averageHeartRate), 'bpm'],
    ['HRV', fmt(rec.averageHrv), 'ms'],
    ['QT', fmt(rec.averageQT), 'ms'],
    ['Resp. rate', fmt(rec.averageRespirationRate), '/min'],
  ];
  if (full) {
    items.push(
      ['SDNN', fmt(rec.sdnn), 'ms'],
      ['RMSSD', fmt(rec.rmssd), 'ms'],
      ['QRS amplitude', fmt(rec.qrsAmplitude, 2), 'mV'],
      ['QRS duration', fmt(rec.qrsDuration), 'ms'],
    );
  }
  return (
    <div className={`grid gap-2 ${full ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-4'}`}>
      {items.map(([l, v, u]) => <Metric key={l} label={l} value={v} unit={u} darkMode={darkMode} />)}
    </div>
  );
}

// ── Detail modal body ──────────────────────────────────────────────────────

function ECGDetail({ record, darkMode }) {
  const samples = useMemo(() => parseWaveform(record?.waveformVoltages), [record]);
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <DiagnosisBadge text={record.diagnosisResults} darkMode={darkMode} />
        <StatusBadge status={record.status} darkMode={darkMode} />
        <span className={`text-sm ${muted}`}>{formatDateTime(recordDate(record))}</span>
        <span className={`text-sm ${muted}`}>· {formatDuration(record.duration)}</span>
      </div>

      <FullWaveform samples={samples} duration={Number(record.duration) || null} darkMode={darkMode} />

      <MetricsGrid rec={record} darkMode={darkMode} full />

      <div className={`grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs ${muted}`}>
        {record.patient_email && <div>Patient: <span className={darkMode ? 'text-gray-200' : 'text-gray-700'}>{record.patient_email}</span></div>}
        {record.doctor_email && <div>Requested by: <span className={darkMode ? 'text-gray-200' : 'text-gray-700'}>{record.doctor_email}</span></div>}
        {record.deviceId && <div>Device: <span className="font-mono">{record.deviceId}</span></div>}
        <div>Record ID: <span className="font-mono">#{record.id}</span></div>
        {record.syncedAt && <div>Synced: {formatDateTime(new Date(record.syncedAt))}</div>}
      </div>

      <p className={`text-[11px] leading-relaxed ${muted}`}>
        The diagnosis shown is generated automatically by the device and is not a medical diagnosis. Consult a doctor to interpret ECG results.
      </p>
    </div>
  );
}

// ── Main card ──────────────────────────────────────────────────────────────

const LIST_PREVIEW = 5;

const ECGHistoryComponent = ({ darkMode = false, selectedUserId = null }) => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const reqIdRef = useRef(0);

  const load = useCallback(async () => {
    const reqId = ++reqIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const list = await getECGList(selectedUserId || null);
      if (reqId !== reqIdRef.current) return;
      const sorted = [...list].sort((a, b) => (recordDate(b)?.getTime() || 0) - (recordDate(a)?.getTime() || 0));
      setRecords(sorted);
    } catch (e) {
      if (reqId !== reqIdRef.current) return;
      setError(e.message || 'Failed to load ECG records');
      setRecords([]);
    } finally {
      if (reqId === reqIdRef.current) setLoading(false);
    }
  }, [selectedUserId]);

  useEffect(() => { setShowAll(false); load(); }, [load]);

  const openRecord = async (rec) => {
    setSelected(rec);
    // List entries normally include the waveform; fetch the full record if not.
    if (!rec.waveformVoltages) {
      setDetailLoading(true);
      try {
        const full = await getECGById(rec.id);
        setSelected(full);
      } catch {
        /* keep summary view */
      } finally {
        setDetailLoading(false);
      }
    }
  };

  const latest = useMemo(() => records.find(r => r.status === 'completed') || records[0] || null, [records]);
  const latestSamples = useMemo(() => parseWaveform(latest?.waveformVoltages), [latest]);
  const visible = showAll ? records : records.slice(0, LIST_PREVIEW);

  const card = `rounded-xl md:rounded-2xl p-4 md:p-6 shadow-lg border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`;
  const heading = darkMode ? 'text-gray-100' : 'text-gray-800';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';

  return (
    <div className={card}>
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${darkMode ? 'bg-red-900/30' : 'bg-red-50'}`}>
            <Activity className={`w-5 h-5 ${darkMode ? 'text-red-400' : 'text-red-600'}`} />
          </div>
          <div>
            <h3 className={`font-semibold text-sm md:text-base ${heading}`}>ECG Recordings</h3>
            <p className={`text-xs ${muted}`}>
              {loading ? 'Loading…' : `${records.length} stored recording${records.length === 1 ? '' : 's'}`}
            </p>
          </div>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className={`p-2 rounded-lg transition-colors disabled:opacity-50 ${darkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'}`}
          aria-label="Refresh ECG recordings"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* States */}
      {loading && !records.length ? (
        <div className="space-y-3 animate-pulse">
          <div className={`h-24 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`} />
          <div className="grid grid-cols-4 gap-2">
            {[0, 1, 2, 3].map(i => <div key={i} className={`h-12 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`} />)}
          </div>
        </div>
      ) : error ? (
        <div className={`flex items-center gap-2 p-3 rounded-lg text-sm ${darkMode ? 'bg-red-900/20 text-red-300' : 'bg-red-50 text-red-700'}`}>
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={load} className="underline font-medium">Retry</button>
        </div>
      ) : !records.length ? (
        <div className={`flex flex-col items-center justify-center py-10 text-center ${muted}`}>
          <Waves className="w-10 h-10 mb-2 opacity-40" />
          <p className="text-sm">No ECG recordings yet</p>
          <p className="text-xs mt-1">Recordings taken on the device will appear here once synced.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* Latest recording */}
          <div className="lg:col-span-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`text-xs font-semibold uppercase tracking-wide ${muted}`}>Latest</span>
                <DiagnosisBadge text={latest.diagnosisResults} darkMode={darkMode} />
              </div>
              <span className={`text-xs ${muted}`}>{formatDateTime(recordDate(latest))}</span>
            </div>
            <button onClick={() => openRecord(latest)} className="block w-full text-left group" aria-label="Open latest ECG recording">
              <WaveformPreview samples={latestSamples} duration={Number(latest.duration) || null} darkMode={darkMode} />
              <span className={`mt-1 inline-flex items-center text-xs font-medium ${darkMode ? 'text-red-400' : 'text-red-600'} group-hover:underline`}>
                View full recording ({formatDuration(latest.duration)}) <ChevronRight className="w-3 h-3" />
              </span>
            </button>
            <MetricsGrid rec={latest} darkMode={darkMode} />
          </div>

          {/* History list */}
          <div className="lg:col-span-2">
            <div className={`text-xs font-semibold uppercase tracking-wide mb-2 ${muted}`}>History</div>
            <ul className={`divide-y rounded-lg border ${darkMode ? 'divide-gray-700 border-gray-700' : 'divide-gray-100 border-gray-100'}`}>
              {visible.map(rec => (
                <li key={rec.id}>
                  <button
                    onClick={() => openRecord(rec)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors ${darkMode ? 'hover:bg-gray-700/50' : 'hover:bg-gray-50'} ${selected?.id === rec.id ? (darkMode ? 'bg-gray-700/40' : 'bg-red-50/50') : ''}`}
                  >
                    <Heart className={`w-4 h-4 flex-shrink-0 ${darkMode ? 'text-red-400' : 'text-red-500'}`} />
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm truncate ${heading}`}>{rec.diagnosisResults || 'No diagnosis'}</div>
                      <div className={`text-[11px] flex items-center gap-1 ${muted}`}>
                        <Clock className="w-3 h-3" /> {formatDateTime(recordDate(rec))}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className={`text-sm font-semibold tabular-nums ${heading}`}>{fmt(rec.averageHeartRate)}<span className={`text-[10px] font-normal ml-0.5 ${muted}`}>bpm</span></div>
                      <div className={`text-[11px] flex items-center justify-end gap-1 ${muted}`}>
                        <Timer className="w-3 h-3" />{formatDuration(rec.duration)}
                      </div>
                    </div>
                    <StatusBadge status={rec.status} darkMode={darkMode} />
                  </button>
                </li>
              ))}
            </ul>
            {records.length > LIST_PREVIEW && (
              <button
                onClick={() => setShowAll(v => !v)}
                className={`mt-2 text-xs font-medium ${darkMode ? 'text-red-400' : 'text-red-600'} hover:underline`}
              >
                {showAll ? 'Show less' : `Show all ${records.length}`}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Detail modal */}
      <DataModal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title={<span className="inline-flex items-center gap-2"><Stethoscope className="w-5 h-5" /> ECG Recording</span>}
        darkMode={darkMode}
        maxWidthClass="max-w-4xl"
      >
        {selected && (detailLoading
          ? <div className={`py-16 text-center text-sm ${muted}`}>Loading recording…</div>
          : <ECGDetail record={selected} darkMode={darkMode} />)}
      </DataModal>
    </div>
  );
};

export default ECGHistoryComponent;
