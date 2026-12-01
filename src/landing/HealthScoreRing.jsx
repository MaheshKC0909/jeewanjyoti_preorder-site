import { motion as Motion, useTransform } from "framer-motion";
import { Activity, Heart, Moon, Waves } from "lucide-react";
import { CountUp, Reveal, useLocalScroll } from "./shared";

const R = 130;
const C = 2 * Math.PI * R;
const SCORE = 0.87;

// `at` = fraction of the ring at which the ring "reaches" this point (ring starts at 12 o'clock).
const POINTS = [
  { label: "Sleep", Icon: Moon, at: 0, pos: "left-1/2 top-0 -translate-x-1/2 -translate-y-[69%]", flip: true },
  { label: "Activity", Icon: Activity, at: 0.25, pos: "right-0 top-1/2 translate-x-1/2 -translate-y-1/2" },
  { label: "Recovery", Icon: Waves, at: 0.5, pos: "left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2" },
  { label: "Heart", Icon: Heart, at: 0.75, pos: "left-0 top-1/2 -translate-x-1/2 -translate-y-1/2" },
];

function RingPoint({ p, fill }) {
  const lit = useTransform(fill, [p.at, p.at + 0.04], [0, 1], { clamp: true });
  const scale = useTransform(lit, [0, 0.6, 1], [0.85, 1.15, 1]);
  const bg = useTransform(lit, [0, 1], ["#ffffff", "#0d8b68"]);
  const color = useTransform(lit, [0, 1], ["#0d8b68", "#ffffff"]);
  return (
    <div className={`absolute ${p.pos} z-10 flex items-center gap-1.5 ${p.flip ? "flex-col-reverse" : "flex-col"}`}>
      <Motion.div style={{ scale, backgroundColor: bg, color }} className="rounded-full p-2.5 shadow-md">
        <p.Icon className="h-4 w-4" />
      </Motion.div>
      <span className="jj-mono rounded-full bg-[#eef7f1]/90 px-1.5 text-[10px] uppercase tracking-[.14em] text-[#63736f]">{p.label}</span>
    </div>
  );
}

export default function HealthScoreRing() {
  const [ref, progress] = useLocalScroll(["start 0.75", "end 0.45"]);
  const fill = useTransform(progress, [0, 1], [0, SCORE]);
  const dashoffset = useTransform(fill, (f) => C * (1 - f));
  // the glowing tip rides the end of the arc
  const tipX = useTransform(fill, (f) => 150 + R * Math.cos(f * Math.PI * 2));
  const tipY = useTransform(fill, (f) => 150 + R * Math.sin(f * Math.PI * 2));
  const tipOpacity = useTransform(fill, [0, 0.02], [0, 1]);

  return (
    <section id="score" ref={ref} className="relative overflow-hidden bg-[#eef7f1] px-6 py-28 lg:px-10 lg:py-40">
      <div className="pointer-events-none absolute left-1/2 top-[58%] h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#45c59b]/15 blur-[100px]" />
      <div className="relative mx-auto max-w-4xl text-center">
        <Reveal>
          <p className="jj-mono text-xs uppercase tracking-[.24em] text-[#0d8b68]">03 · The overview</p>
          <h2 className="mt-5 text-5xl font-semibold leading-[.98] sm:text-7xl">Your daily<br /><span className="text-[#0d8b68]">wellness overview.</span></h2>
        </Reveal>

        <div className="relative mx-auto mt-20 h-[300px] w-[300px] sm:h-[380px] sm:w-[380px]">
          {/* slow orbiting tick ring for a sense of "always on" */}
          <svg viewBox="0 0 300 300" className="jj-spin-slow pointer-events-none absolute -inset-6 h-[calc(100%+3rem)] w-[calc(100%+3rem)] text-[#0d8b68]/25">
            <circle cx="150" cy="150" r="146" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="1 7" />
          </svg>

          {POINTS.map((p) => <RingPoint key={p.label} p={p} fill={fill} />)}

          <svg viewBox="0 0 300 300" className="h-full w-full -rotate-90 overflow-visible">
            <defs>
              <linearGradient id="jj-ring-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#45c59b" />
                <stop offset="100%" stopColor="#0d8b68" />
              </linearGradient>
              <filter id="jj-ring-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="4" />
              </filter>
            </defs>
            <circle cx="150" cy="150" r={R} fill="none" stroke="#d7e8dd" strokeWidth="14" />
            <Motion.circle cx="150" cy="150" r={R} fill="none" stroke="#45c59b" strokeOpacity=".35" strokeWidth="14" strokeLinecap="round" strokeDasharray={C} filter="url(#jj-ring-glow)" style={{ strokeDashoffset: dashoffset }} />
            <Motion.circle cx="150" cy="150" r={R} fill="none" stroke="url(#jj-ring-grad)" strokeWidth="14" strokeLinecap="round" strokeDasharray={C} style={{ strokeDashoffset: dashoffset }} />
            <Motion.circle r="5" fill="#fff" cx={tipX} cy={tipY} style={{ opacity: tipOpacity }} />
            <Motion.circle r="11" fill="#45c59b" fillOpacity=".35" cx={tipX} cy={tipY} style={{ opacity: tipOpacity }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-7xl font-semibold tracking-[-.06em] text-[#10211d]"><CountUp to={87} duration={1.8} /></p>
            <p className="jj-mono mt-2 text-xs uppercase tracking-[.2em] text-[#0d8b68]">Health score</p>
          </div>
        </div>
        <p className="mx-auto mt-14 max-w-sm text-sm text-[#63736f]">A simple daily overview of your wellness — not a medical diagnosis.</p>
      </div>
    </section>
  );
}
