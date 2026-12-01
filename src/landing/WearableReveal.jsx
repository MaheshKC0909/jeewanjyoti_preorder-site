import { easeOut, motion as Motion, useSpring, useTransform } from "framer-motion";
import { Activity, Droplets, HeartPulse, Moon } from "lucide-react";
import MEDIA from "./media";
import { useLocalScroll } from "./shared";

const STAGES = [
  { at: 0.0, text: "IT STARTS", accent: "WITH YOU." },
  { at: 0.18, text: "CONTINUOUS", accent: "HEALTH MONITORING." },
  { at: 0.4, text: "EVERY SIGNAL,", accent: "IN REAL TIME." },
  { at: 0.62, text: "YOUR DATA,", accent: "ALWAYS MOVING." },
  { at: 0.84, text: "STRAIGHT TO", accent: "YOUR PHONE." },
];

// Chips sit around the band (right half) on desktop, and above/below the headline on mobile
// so they never cover the text.
const METRICS = [
  { label: "BPM", value: "72", Icon: HeartPulse, pos: "left-[6%] top-[14%] lg:left-[44%] lg:top-[22%]", side: -1, delay: 0, float: "jj-float" },
  { label: "SPO₂", value: "98%", Icon: Droplets, pos: "right-[6%] top-[18%] lg:right-[8%] lg:top-[18%]", side: 1, delay: 0.03, float: "jj-float-delay" },
  { label: "SLEEP", value: "87", Icon: Moon, pos: "left-[8%] bottom-[16%] lg:left-[46%] lg:bottom-[22%]", side: -1, delay: 0.06, float: "jj-float-delay" },
  { label: "STEPS", value: "8,426", Icon: Activity, pos: "right-[6%] bottom-[12%] lg:right-[10%] lg:bottom-[24%]", side: 1, delay: 0.09, float: "jj-float" },
];

// Deterministic pseudo-random so the particle field is stable between renders/HMR.
const rand = (i, salt) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const PARTICLE_SEEDS = Array.from({ length: 22 }, (_, i) => {
  const angle = rand(i, 1) * Math.PI * 2;
  const dist = 180 + rand(i, 2) * 260;
  return {
    x0: Math.cos(angle) * dist,
    y0: Math.sin(angle) * dist * 0.7,
    delay: rand(i, 3) * 0.1,
    size: 4 + Math.round(rand(i, 4) * 4),
  };
});

function StageText({ progress }) {
  return (
    <div className="relative h-[100px] sm:h-[150px]">
      {STAGES.map((s, i) => {
        const next = STAGES[i + 1]?.at ?? 1.0001;
        return <StageLine key={i} progress={progress} start={s.at} end={next} text={s.text} accent={s.accent} last={i === STAGES.length - 1} />;
      })}
    </div>
  );
}

function StageLine({ progress, start, end, text, accent, last }) {
  const first = start === 0;
  const fadeIn = first ? 0.001 : 0.07;
  const fadeOut = last ? 0.0001 : 0.07;
  const range = [start, start + fadeIn, end - fadeOut, end];
  const opacity = useTransform(progress, range, [first ? 1 : 0, 1, 1, last ? 1 : 0], { ease: easeOut });
  const y = useTransform(progress, range, [first ? 0 : 36, 0, 0, last ? 0 : -36], { ease: easeOut });
  const filter = useTransform(progress, range, [first ? "blur(0px)" : "blur(8px)", "blur(0px)", "blur(0px)", last ? "blur(0px)" : "blur(8px)"]);
  return (
    <Motion.h2 style={{ opacity, y, filter }} className="absolute inset-0 text-[2.6rem] font-semibold leading-[1] tracking-[-.05em] text-white sm:text-7xl">
      {text}<br /><span className="text-[#45c59b]">{accent}</span>
    </Motion.h2>
  );
}

function Metric({ m, progress }) {
  const s = 0.4 + m.delay;
  const opacity = useTransform(progress, [s, s + 0.08, 0.66, 0.76], [0, 1, 1, 0], { ease: easeOut });
  const scale = useTransform(progress, [s, s + 0.1, 0.66, 0.76], [0.6, 1, 1, 0.5], { ease: easeOut });
  const rotate = useTransform(progress, [s, s + 0.1], [m.side * 8, 0], { ease: easeOut });
  const y = useTransform(progress, [s, s + 0.1], [24, 0], { ease: easeOut });
  return (
    <Motion.div style={{ opacity, scale, rotate, y }} className={`absolute z-10 ${m.pos}`}>
      <div className={`rounded-2xl border border-white/15 bg-white/10 p-4 text-white shadow-[0_8px_30px_rgba(0,0,0,.3)] backdrop-blur-xl ${m.float}`}>
        <m.Icon className="h-4 w-4 text-[#45c59b]" />
        <p className="mt-2 text-2xl font-semibold">{m.value}</p>
        <p className="jj-mono text-[9px] tracking-[.16em] text-white/50">{m.label}</p>
      </div>
    </Motion.div>
  );
}

function Particle({ progress, seed }) {
  const start = 0.64 + seed.delay;
  const end = Math.min(start + 0.2, 0.96);
  const opacity = useTransform(progress, [start, start + 0.04, end - 0.02, end], [0, 1, 1, 0]);
  const x = useTransform(progress, [start, end], [seed.x0, 0], { ease: easeOut });
  const y = useTransform(progress, [start, end], [seed.y0, 0], { ease: easeOut });
  const scale = useTransform(progress, [start, end], [1, 0.3]);
  return (
    <Motion.span
      style={{ opacity, x, y, scale, width: seed.size, height: seed.size }}
      className="absolute -ml-1 -mt-1 rounded-full bg-[#7ee6bd] shadow-[0_0_12px_3px_rgba(69,197,155,.7)]"
    />
  );
}

function MiniPhone({ progress }) {
  const fill = useTransform(progress, [0.88, 1], ["0%", "87%"]);
  return (
    <div className="relative h-60 w-[7.5rem] rounded-[1.7rem] border-[5px] border-[#0d1b17] bg-[#0d1b17] shadow-[0_30px_80px_rgba(0,0,0,.5),0_0_60px_rgba(69,197,155,.25)] sm:h-72 sm:w-36">
      <div className="absolute left-1/2 top-1.5 z-10 h-1.5 w-10 -translate-x-1/2 rounded-full bg-black" />
      <div className="h-full w-full overflow-hidden rounded-[1.35rem] bg-gradient-to-b from-[#123029] to-[#0a1a16] p-3 pt-5 text-white">
        <p className="jj-mono flex items-center gap-1.5 text-[7px] uppercase tracking-[.2em] text-[#45c59b]">
          <span className="relative flex h-1.5 w-1.5"><span className="jj-pulse-ring absolute inset-0 rounded-full bg-[#45c59b]" /><span className="relative h-1.5 w-1.5 rounded-full bg-[#45c59b]" /></span>
          Synced
        </p>
        <p className="mt-3 text-[9px] text-white/50">Health score</p>
        <p className="text-3xl font-semibold tracking-[-.05em]">87</p>
        <div className="mt-1.5 h-1 rounded-full bg-white/10"><Motion.div style={{ width: fill }} className="h-full rounded-full bg-[#45c59b]" /></div>
        <div className="mt-3 grid grid-cols-2 gap-1.5">
          {[["BPM", "72"], ["SpO₂", "98%"], ["Sleep", "87"], ["Steps", "8.4k"]].map(([l, v]) => (
            <div key={l} className="rounded-lg bg-white/[.06] p-1.5">
              <p className="text-[7px] text-white/45">{l}</p>
              <p className="text-xs font-semibold">{v}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function WearableReveal() {
  const [ref, rawProgress] = useLocalScroll(["start start", "end end"]);
  const progress = useSpring(rawProgress, { stiffness: 130, damping: 26, mass: 0.35, restDelta: 0.0005 });

  const bandScale = useTransform(progress, [0, 0.4, 0.68], [1, 1.55, 1.7], { ease: easeOut });
  const bandOpacity = useTransform(progress, [0.66, 0.9], [1, 0.12], { ease: easeOut });
  const bandBlur = useTransform(progress, [0.66, 0.9], ["blur(0px)", "blur(10px)"]);
  const sensorGlow = useTransform(progress, [0.12, 0.3, 0.62, 0.74], [0, 1, 1, 0]);
  const scanY = useTransform(progress, [0.18, 0.4], ["-10%", "110%"]);
  const scanOpacity = useTransform(progress, [0.18, 0.22, 0.36, 0.4], [0, 1, 1, 0]);
  const phoneOpacity = useTransform(progress, [0.78, 0.92], [0, 1], { ease: easeOut });
  const phoneScale = useTransform(progress, [0.78, 0.95], [0.7, 1], { ease: easeOut });
  const phoneY = useTransform(progress, [0.78, 0.95], [60, 0], { ease: easeOut });
  const phoneRotate = useTransform(progress, [0.78, 0.95], [-10, 0], { ease: easeOut });

  return (
    <section id="wearable" ref={ref} className="relative h-[520vh] bg-[#07101a] text-white">
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* product shot sits on the right on desktop and fades into the matching navy backdrop */}
        <Motion.div
          style={{ scale: bandScale, opacity: bandOpacity, filter: bandBlur, transformOrigin: "46% 42%" }}
          className="absolute inset-0 lg:left-[28%]"
        >
          {MEDIA.wearablePerson && (
            <img
              src={encodeURI(MEDIA.wearablePerson)}
              alt="Digital Care health band"
              className="h-full w-full object-cover opacity-60 lg:opacity-100"
              style={{ objectPosition: "48% 45%", WebkitMaskImage: "radial-gradient(75% 85% at 50% 48%, #000 55%, transparent 100%)", maskImage: "radial-gradient(75% 85% at 50% 48%, #000 55%, transparent 100%)" }}
            />
          )}
          {/* the green optical sensor gently "wakes up" while the monitoring stage plays */}
          <Motion.div
            style={{ opacity: sensorGlow }}
            className="pointer-events-none absolute left-[46%] top-[40%] h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#45c59b]/40 blur-3xl mix-blend-screen"
          />
          <Motion.div
            style={{ top: scanY, opacity: scanOpacity }}
            className="pointer-events-none absolute inset-x-[25%] h-px bg-gradient-to-r from-transparent via-[#7ee6bd] to-transparent shadow-[0_0_20px_4px_rgba(69,197,155,.6)]"
          />
        </Motion.div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07101a] via-[#07101a]/70 to-transparent lg:via-[#07101a]/30" />
        <div className="jj-grid-lines pointer-events-none absolute inset-0 opacity-[.08]" />

        {METRICS.map((m) => <Metric key={m.label} m={m} progress={progress} />)}

        {/* particles converge into the phone; both share the same anchor point */}
        <div className="absolute left-1/2 top-[76%] lg:left-[70%] lg:top-1/2">
          {PARTICLE_SEEDS.map((seed, i) => <Particle key={i} progress={progress} seed={seed} />)}
          <Motion.div style={{ opacity: phoneOpacity, scale: phoneScale, y: phoneY, rotate: phoneRotate }} className="absolute -translate-x-1/2 -translate-y-1/2">
            <MiniPhone progress={progress} />
          </Motion.div>
        </div>

        <div className="relative mx-auto flex h-full max-w-7xl items-center px-6 lg:px-10">
          <div className="w-full max-w-xl">
            <p className="jj-mono mb-6 text-xs uppercase tracking-[.24em] text-[#45c59b]">01 · The wearable</p>
            <StageText progress={progress} />
          </div>
        </div>
      </div>
    </section>
  );
}
