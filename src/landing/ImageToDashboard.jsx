import { useEffect, useState } from "react";
import { motion as Motion, useTransform } from "framer-motion";
import { useLocalScroll, Visual } from "./shared";

const MODULES = [
  ["SLEEP", 87],
  ["ACTIVITY", 91],
  ["RECOVERY", 82],
  ["HEART", 89],
];

// Renders a MotionValue as a rounded number — counts are tied to scroll so they
// always play while the card is actually visible (a time-based count-up would
// finish while the card was still transparent).
function Live({ value }) {
  const [n, setN] = useState(() => Math.round(value.get()));
  useEffect(() => value.on("change", (v) => setN(Math.round(v))), [value]);
  return <>{n}</>;
}

function ModuleTile({ label, value, progress, i }) {
  const s = 0.42 + i * 0.04;
  const count = useTransform(progress, [s, s + 0.18], [0, value], { clamp: true });
  const width = useTransform(count, (v) => `${v}%`);
  const opacity = useTransform(progress, [s, s + 0.06], [0, 1]);
  const y = useTransform(progress, [s, s + 0.08], [14, 0]);
  return (
    <Motion.div style={{ opacity, y }} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/5">
      <p className="jj-mono text-[10px] uppercase tracking-[.18em] text-white/40">{label}</p>
      <p className="mt-2 text-2xl font-semibold"><Live value={count} /></p>
      <div className="mt-2 h-1 rounded-full bg-white/10"><Motion.div style={{ width }} className="h-full rounded-full bg-[#45c59b]/80" /></div>
    </Motion.div>
  );
}

export default function ImageToDashboard() {
  const [ref, progress] = useLocalScroll(["start start", "end end"]);

  const photoX = useTransform(progress, [0.15, 0.7], ["0%", "-28%"]);
  const photoScale = useTransform(progress, [0.15, 0.7], [1, 0.5]);
  const photoRadius = useTransform(progress, [0.15, 0.7], [0, 56]);
  const scanX = useTransform(progress, [0.08, 0.4], ["-5%", "105%"]);
  const scanOpacity = useTransform(progress, [0.08, 0.12, 0.36, 0.4], [0, 1, 1, 0]);
  const gridOpacity = useTransform(progress, [0.1, 0.35, 0.7], [0, 0.5, 0.25]);
  const dashOpacity = useTransform(progress, [0.35, 0.55], [0, 1]);
  const dashX = useTransform(progress, [0.35, 0.65], ["8%", "0%"]);
  const dashScale = useTransform(progress, [0.35, 0.65], [0.94, 1]);
  const score = useTransform(progress, [0.4, 0.7], [0, 87], { clamp: true });
  const scoreWidth = useTransform(score, (v) => `${v}%`);
  const kickerOpacity = useTransform(progress, [0, 0.2, 0.85, 1], [1, 1, 1, 0]);

  return (
    <section ref={ref} className="jj-void relative h-[380vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <Motion.div style={{ x: photoX, scale: photoScale, borderRadius: photoRadius }} className="absolute inset-0 overflow-hidden shadow-[0_40px_120px_rgba(0,0,0,.5)]">
          <Visual id="exercisePhoto" tone="ocean" className="h-full w-full" overlay="left" />
          {/* digitising pass: grid + a glowing scan bar sweep across the photo */}
          <Motion.div style={{ opacity: gridOpacity }} className="jj-grid-lines pointer-events-none absolute inset-0" />
          <Motion.div style={{ left: scanX, opacity: scanOpacity }} className="pointer-events-none absolute inset-y-0 w-24 -translate-x-1/2">
            <div className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-[#7ee6bd] shadow-[0_0_24px_6px_rgba(69,197,155,.65)]" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#45c59b]/15 to-transparent" />
          </Motion.div>
        </Motion.div>

        <Motion.div style={{ opacity: kickerOpacity }} className="pointer-events-none absolute left-6 top-24 z-10 sm:left-12">
          <p className="jj-mono rounded-full border border-white/10 bg-[#081310]/70 px-4 py-2 text-xs uppercase tracking-[.24em] text-[#45c59b] backdrop-blur-md">Real world → digital health</p>
        </Motion.div>

        <Motion.div style={{ opacity: dashOpacity, x: dashX, scale: dashScale }} className="absolute inset-y-0 right-0 flex w-full items-center justify-center px-6 sm:w-[62%] sm:px-0">
          <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-[#10211d]/90 p-8 text-white shadow-[0_30px_100px_rgba(0,0,0,.5)] backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <p className="jj-mono text-xs uppercase tracking-[.2em] text-white/45">Health score</p>
              <span className="jj-mono flex items-center gap-1.5 text-[9px] uppercase tracking-[.2em] text-[#45c59b]">
                <span className="relative flex h-1.5 w-1.5"><span className="jj-pulse-ring absolute inset-0 rounded-full bg-[#45c59b]" /><span className="relative h-1.5 w-1.5 rounded-full bg-[#45c59b]" /></span>
                Live
              </span>
            </div>
            <p className="mt-3 text-7xl font-semibold tracking-[-.06em] text-[#45c59b]"><Live value={score} /></p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
              <Motion.div style={{ width: scoreWidth }} className="relative h-full rounded-full bg-gradient-to-r from-[#0d8b68] to-[#45c59b]">
                <span className="jj-shimmer absolute inset-0" />
              </Motion.div>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-3">
              {MODULES.map(([label, value], i) => <ModuleTile key={label} label={label} value={value} progress={progress} i={i} />)}
            </div>
          </div>
        </Motion.div>
      </div>
    </section>
  );
}
