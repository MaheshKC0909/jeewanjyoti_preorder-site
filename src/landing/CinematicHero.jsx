import { motion as Motion, useReducedMotion, useTransform } from "framer-motion";
import { ArrowRight, HeartPulse } from "lucide-react";
import { EASE_OUT, MaskLine, useLocalScroll, Visual } from "./shared";

const ECG = "M0 40 H120 L132 40 L140 10 L150 70 L160 40 H250 L262 28 L272 52 L282 40 H400 L412 40 L420 10 L430 70 L440 40 H530 L542 28 L552 52 L562 40 H680 L692 40 L700 10 L710 70 L720 40 H800";

function EcgSweep({ reduce }) {
  return (
    <svg viewBox="0 0 800 80" preserveAspectRatio="none" className="jj-fade-x h-16 w-full overflow-visible sm:h-20">
      <path d={ECG} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <Motion.path
        d={ECG}
        fill="none"
        stroke="#45c59b"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        className="jj-glow"
        initial={{ pathLength: 0, pathOffset: 0 }}
        animate={reduce ? { pathLength: 1 } : { pathLength: [0, 0.35, 0.35], pathOffset: [0, 0.65, 1] }}
        transition={reduce ? { duration: 0 } : { duration: 3.6, repeat: Infinity, ease: "linear", times: [0, 0.35, 1] }}
      />
    </svg>
  );
}

function LiveChip({ label, children }) {
  return (
    <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-white shadow-[0_10px_40px_rgba(0,0,0,.3)] backdrop-blur-xl">
      <p className="jj-mono flex items-center gap-2 text-[9px] tracking-[.16em] text-white/50">
        <span className="relative flex h-1.5 w-1.5">
          <span className="jj-pulse-ring absolute inset-0 rounded-full bg-[#45c59b]" />
          <span className="relative h-1.5 w-1.5 rounded-full bg-[#45c59b]" />
        </span>
        {label}
      </p>
      {children}
    </div>
  );
}

export default function CinematicHero({ onNavigate }) {
  const reduce = useReducedMotion();
  const [ref, progress] = useLocalScroll(["start start", "end start"]);

  const scale = useTransform(progress, [0, 1], [1.04, 1.2]);
  const headlineY = useTransform(progress, [0, 1], [0, reduce ? 0 : -130]);
  const headlineOpacity = useTransform(progress, [0, 0.6], [1, 0.15]);
  const indicatorOpacity = useTransform(progress, [0, 0.15], [1, 0]);
  const chipsOpacity = useTransform(progress, [0.3, 0.55], [0, 1]);
  const chipsY = useTransform(progress, [0.3, 0.55], [24, 0]);
  const ecgOpacity = useTransform(progress, [0, 0.5], [1, 0]);

  return (
    <section ref={ref} className="jj-dark relative h-[160vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <Motion.div
          style={{ scale }}
          initial={reduce ? false : { opacity: 0, filter: "blur(12px)" }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          transition={{ duration: 1.4, ease: EASE_OUT }}
          className="absolute inset-0"
        >
          <Visual id="hero" tone="dawn" className="h-full w-full" focus="70% 35%" overlay="left" />
        </Motion.div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#10211d] to-transparent" />
        <div className="jj-grid-lines pointer-events-none absolute inset-0 opacity-[.12]" />

        <Motion.div style={{ y: headlineY, opacity: headlineOpacity }} className="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-6 pt-16 lg:px-10">
          <Motion.p
            initial={{ opacity: 0, letterSpacing: "0.4em" }}
            animate={{ opacity: 1, letterSpacing: "0.24em" }}
            transition={{ duration: 1.1, ease: EASE_OUT }}
            className="jj-mono text-xs uppercase text-[#45c59b]"
          >
            Connected digital care · Nepal
          </Motion.p>
          <h1 className="mt-6 max-w-5xl text-[3.4rem] font-semibold leading-[.94] tracking-[-.06em] sm:text-8xl lg:text-[6.8rem]">
            <MaskLine delay={0.1}>Your health.</MaskLine>
            <MaskLine delay={0.22} className="text-[#45c59b]">Always connected.</MaskLine>
          </h1>
          <Motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8, ease: EASE_OUT }}
            className="mt-8 max-w-xl text-lg leading-relaxed text-white/65 sm:text-xl"
          >
            One intelligent digital-care platform connecting your health, fitness, family and everyday wellbeing.
          </Motion.p>
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 0.8, ease: EASE_OUT }}
            className="mt-10 flex flex-wrap gap-3"
          >
            <button onClick={() => onNavigate("data")} className="group relative overflow-hidden rounded-full bg-[#45c59b] px-6 py-3.5 font-semibold text-[#10211d] shadow-[0_10px_40px_rgba(69,197,155,.35)] transition-transform hover:scale-[1.03]">
              <span className="jj-shimmer pointer-events-none absolute inset-0" />
              <span className="relative">Explore digital care <ArrowRight className="ml-2 inline h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
            </button>
            <button onClick={() => onNavigate("technology")} className="rounded-full border border-white/20 px-6 py-3.5 font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/10">
              Discover the technology
            </button>
          </Motion.div>
        </Motion.div>

        <Motion.div
          style={{ opacity: ecgOpacity }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 1 }}
          className="pointer-events-none absolute bottom-[18%] right-0 hidden w-[56%] lg:block"
        >
          <EcgSweep reduce={reduce} />
        </Motion.div>

        <Motion.div style={{ opacity: chipsOpacity, y: chipsY }} className="pointer-events-none absolute bottom-28 right-6 hidden flex-col gap-3 sm:right-16 sm:flex">
          <LiveChip label="HEART RATE">
            <p className="mt-2 flex items-center gap-2 text-2xl font-semibold">
              <Motion.span animate={reduce ? undefined : { scale: [1, 1.25, 1, 1.12, 1] }} transition={{ duration: 0.85, repeat: Infinity, repeatDelay: 0.15 }}>
                <HeartPulse className="h-4 w-4 text-[#45c59b]" />
              </Motion.span>
              72 <small className="text-xs font-normal text-[#45c59b]">BPM</small>
            </p>
          </LiveChip>
          <LiveChip label="SPO₂">
            <p className="mt-2 text-2xl font-semibold">98<small className="text-xs font-normal text-[#45c59b]">%</small></p>
          </LiveChip>
        </Motion.div>

        <Motion.button
          style={{ opacity: indicatorOpacity }}
          onClick={() => onNavigate("wearable")}
          aria-label="Scroll to explore"
          className="jj-mono absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 text-[11px] uppercase tracking-[.22em] text-white/60 transition-colors hover:text-white"
        >
          Scroll to explore
          <span className="flex h-9 w-5 justify-center rounded-full border border-white/30 pt-1.5">
            <Motion.span
              className="h-2 w-1 rounded-full bg-[#45c59b]"
              animate={reduce ? undefined : { y: [0, 12, 0], opacity: [1, 0.2, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            />
          </span>
        </Motion.button>
      </div>
    </section>
  );
}
