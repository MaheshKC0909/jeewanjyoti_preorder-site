import { motion as Motion, useTransform } from "framer-motion";
import { useLocalScroll, Visual } from "./shared";

const SLEEP_BARS = [25, 32, 42, 38, 55, 70, 64, 83, 76, 88, 65, 40, 28, 20, 35, 52, 71, 60, 42, 30, 22, 18, 15, 18];
const ECG = "M0 60 L110 60 L122 54 L130 60 L140 60 L150 8 L162 112 L172 60 L200 60 L220 44 L240 60 L360 60 L372 54 L380 60 L390 60 L400 8 L412 112 L422 60 L450 60 L470 44 L490 60 L720 60";

const STARS = Array.from({ length: 28 }, (_, i) => ({
  left: `${(Math.sin(i * 91.7) * 0.5 + 0.5) * 100}%`,
  top: `${(Math.cos(i * 37.3) * 0.5 + 0.5) * 55}%`,
  delay: `${(i % 7) * 0.45}s`,
  size: i % 5 === 0 ? 3 : 2,
}));

function SleepBar({ progress, i, height }) {
  const start = 0.04 + (i / SLEEP_BARS.length) * 0.2;
  const h = useTransform(progress, [start, start + 0.05], [0, height], { clamp: true });
  const pct = useTransform(h, (v) => `${v}%`);
  const deep = i > 9 && i < 15;
  return (
    <Motion.span
      style={{ height: pct }}
      className={`flex-1 rounded-t ${deep ? "bg-gradient-to-t from-[#0d8b68] to-[#45c59b] shadow-[0_0_14px_rgba(69,197,155,.45)]" : "bg-white/20"}`}
    />
  );
}

function Fade({ progress, range, className = "", children }) {
  const opacity = useTransform(progress, range, [0, 1, 1, 0]);
  const y = useTransform(progress, range, [24, 0, 0, -24]);
  return <Motion.div style={{ opacity, y }} className={className}>{children}</Motion.div>;
}

function FadeIn({ progress, range, children }) {
  const opacity = useTransform(progress, range, [0, 1]);
  const y = useTransform(progress, range, [16, 0]);
  return <Motion.div style={{ opacity, y }}>{children}</Motion.div>;
}

function EcgLine() {
  return (
    <svg viewBox="0 0 720 120" preserveAspectRatio="none" className="h-28 w-1/2 shrink-0 overflow-visible sm:h-40">
      <path d={ECG} fill="none" stroke="#45c59b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function SleepAndHeart() {
  const [ref, progress] = useLocalScroll(["start start", "end end"]);
  const bgScale = useTransform(progress, [0, 1], [1, 1.08]);
  const night = useTransform(progress, [0.3, 0.45], [1, 0]);
  const pulse = useTransform(progress, [0.42, 0.52], [0, 1]);
  const sleepGroupOpacity = useTransform(progress, [0.28, 0.36], [1, 0]);
  const sleepGroupY = useTransform(progress, [0.28, 0.36], [0, -20]);
  const ecgGroupOpacity = useTransform(progress, [0.44, 0.52], [0, 1]);
  const ecgScaleX = useTransform(progress, [0.44, 0.56], [0.6, 1]);

  return (
    <section id="heart" ref={ref} className="jj-void relative h-[480vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <Motion.div style={{ scale: bgScale }} className="absolute inset-0">
          <Visual id="sleepingPerson" tone="midnight" className="h-full w-full" overlay="left" />
        </Motion.div>

        {/* night sky during the sleep phase */}
        <Motion.div style={{ opacity: night }} className="pointer-events-none absolute inset-0">
          {STARS.map((s, i) => (
            <span key={i} className="jj-twinkle absolute rounded-full bg-white" style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay }} />
          ))}
        </Motion.div>

        {/* soft green heartbeat wash for the heart phase */}
        <Motion.div style={{ opacity: pulse }} className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_50%,rgba(69,197,155,.18),transparent_70%)]" />

        {/* ECG: full-bleed behind the text, edge-faded, with glow */}
        <Motion.div style={{ opacity: ecgGroupOpacity, scaleX: ecgScaleX }} className="jj-fade-x pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden">
          <div className="jj-marquee-track jj-glow flex w-[200%]">
            <EcgLine />
            <EcgLine />
          </div>
        </Motion.div>

        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-6 lg:px-10">
          <div className="relative h-[110px] max-w-2xl sm:h-[160px]">
            <Fade progress={progress} range={[-0.01, 0, 0.24, 0.32]} className="absolute inset-0 text-[2.6rem] font-semibold leading-[1] tracking-[-.05em] text-white sm:text-7xl">
              SLEEP.<br /><span className="text-[#45c59b]">Where recovery begins.</span>
            </Fade>
            <Fade progress={progress} range={[0.44, 0.5, 1, 1.01]} className="absolute inset-0 text-[2.6rem] font-semibold leading-[1] tracking-[-.05em] text-white sm:text-7xl">
              EVERY BEAT.<br /><span className="text-[#45c59b]">Every moment.</span>
            </Fade>
          </div>

          {/* both stat groups share one slot so neither pushes the other off-screen */}
          <div className="relative mt-10 h-[220px] max-w-3xl sm:mt-40 sm:h-[200px]">
            <Motion.div style={{ opacity: sleepGroupOpacity, y: sleepGroupY }} className="absolute inset-x-0 top-0">
              <div className="flex h-24 items-end gap-1 border-b border-white/10 sm:h-28">
                {SLEEP_BARS.map((h, i) => <SleepBar key={i} progress={progress} i={i} height={h} />)}
              </div>
              <div className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
                <FadeIn progress={progress} range={[0.08, 0.14]}><p className="text-3xl font-semibold text-white">7h 42m</p><p className="jj-mono text-[10px] uppercase tracking-[.18em] text-white/45">Total sleep</p></FadeIn>
                <FadeIn progress={progress} range={[0.14, 0.2]}><p className="text-3xl font-semibold text-white">1h 42m</p><p className="jj-mono text-[10px] uppercase tracking-[.18em] text-[#45c59b]">Deep sleep</p></FadeIn>
                <FadeIn progress={progress} range={[0.2, 0.26]}><p className="text-3xl font-semibold text-white">1h 58m</p><p className="jj-mono text-[10px] uppercase tracking-[.18em] text-white/45">REM</p></FadeIn>
              </div>
            </Motion.div>

            <Motion.div style={{ opacity: ecgGroupOpacity }} className="absolute inset-x-0 bottom-0 flex flex-wrap items-end gap-x-8 gap-y-4">
              <FadeIn progress={progress} range={[0.52, 0.58]}><p className="text-5xl font-semibold text-white">72 <small className="text-lg font-normal text-[#45c59b]">BPM</small></p></FadeIn>
              <FadeIn progress={progress} range={[0.6, 0.66]}><p className="jj-mono text-[10px] uppercase tracking-[.18em] text-white/45">Resting</p><p className="text-2xl font-semibold text-white">61 BPM</p></FadeIn>
              <FadeIn progress={progress} range={[0.68, 0.74]}><p className="jj-mono text-[10px] uppercase tracking-[.18em] text-white/45">Daily range</p><p className="text-2xl font-semibold text-white">58–124 BPM</p></FadeIn>
              <FadeIn progress={progress} range={[0.76, 0.82]}><p className="jj-mono text-[10px] uppercase tracking-[.18em] text-white/45">HRV</p><p className="text-2xl font-semibold text-white">64 ms</p></FadeIn>
            </Motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
