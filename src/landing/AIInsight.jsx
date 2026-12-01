import { useEffect, useState } from "react";
import { motion as Motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { EASE, EASE_OUT, Kicker, Reveal } from "./shared";

const ORBIT_OUTER = Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2);
const ORBIT_INNER = Array.from({ length: 3 }, (_, i) => (i / 3) * Math.PI * 2 + 0.4);
const CYCLE_MS = 4200;

const INSIGHTS = [
  { tag: "Today's insight", text: "Your activity was higher than your weekly average today." },
  { tag: "Sleep insight", text: "Your sleep duration improved compared with your recent average." },
  { tag: "Activity insight", text: "You maintained consistent movement throughout the day." },
];

function Typewriter({ text, active }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? text.length : 0);

  useEffect(() => {
    if (!active || reduce) return;
    setN(0);
    const id = setInterval(() => setN((v) => (v >= text.length ? (clearInterval(id), v) : v + 1)), 16);
    return () => clearInterval(id);
  }, [active, text, reduce]);

  return (
    <span>
      {text.slice(0, n)}
      {n < text.length && <span className="ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[3px] animate-pulse bg-[#45c59b]" />}
    </span>
  );
}

function InsightCard({ item, index, active }) {
  const offset = active - index;
  return (
    <Motion.div
      animate={{
        y: offset === 0 ? 0 : offset > 0 ? -offset * 14 : 40,
        scale: offset === 0 ? 1 : 1 - Math.min(offset, 3) * 0.04,
        opacity: offset < 0 ? 0 : 1,
        zIndex: 10 - offset,
        pointerEvents: offset < 0 ? "none" : "auto",
      }}
      transition={{ duration: 0.6, ease: EASE }}
      className="absolute inset-0 overflow-hidden rounded-[1.6rem] border border-white/10 bg-gradient-to-br from-[#163a31] to-[#10211d] p-8 shadow-2xl"
    >
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#45c59b]/10 blur-2xl" />
      <p className="jj-mono flex items-center gap-2 text-[10px] uppercase tracking-[.2em] text-[#45c59b]"><Sparkles className="h-3.5 w-3.5" />{item.tag}</p>
      <p className="mt-5 text-xl font-medium leading-relaxed text-white">
        {offset === 0 ? <Typewriter text={item.text} active={offset === 0} /> : item.text}
      </p>
    </Motion.div>
  );
}

export default function AIInsight() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setActive((a) => (a + 1) % INSIGHTS.length), CYCLE_MS);
    return () => clearInterval(id);
  }, [playing, active]);

  return (
    <section id="ai" className="jj-dark relative px-6 py-24 lg:px-10 lg:py-36">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <Kicker index={5} tone="dark">The intelligence layer</Kicker>
          <h2 className="mt-5 max-w-2xl text-5xl font-semibold leading-[.98] text-white sm:text-7xl">
            Data is only the beginning.<br /><span className="text-[#45c59b]">Turn it into understanding.</span>
          </h2>
        </Reveal>

        <div className="mt-16 grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <Reveal delay={0.1} className="flex justify-center">
            <div className="relative flex h-64 w-64 items-center justify-center">
              <Motion.div animate={{ scale: [1, 1.1, 1], opacity: [0.7, 1, 0.7] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }} className="absolute h-44 w-44 rounded-full bg-[#45c59b]/25 blur-3xl" />
              {/* expanding "thinking" pulses */}
              <span className="jj-pulse-ring absolute h-28 w-28 rounded-full border border-[#45c59b]/50" />
              <span className="jj-pulse-ring absolute h-28 w-28 rounded-full border border-[#45c59b]/50" style={{ animationDelay: "1.2s" }} />
              {/* two counter-rotating orbits of data points */}
              <div className="jj-spin-slow absolute inset-0">
                {ORBIT_OUTER.map((a, i) => (
                  <Motion.span
                    key={i}
                    initial={{ opacity: 0, scale: 0 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: i * 0.06, ease: EASE_OUT }}
                    style={{ left: `${50 + Math.cos(a) * 46}%`, top: `${50 + Math.sin(a) * 46}%` }}
                    className="absolute -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-[#45c59b] shadow-[0_0_10px_rgba(69,197,155,.9)]"
                  />
                ))}
              </div>
              <div className="jj-spin-rev absolute inset-8 rounded-full border border-dashed border-[#45c59b]/20">
                {ORBIT_INNER.map((a, i) => (
                  <span
                    key={i}
                    style={{ left: `${50 + Math.cos(a) * 50}%`, top: `${50 + Math.sin(a) * 50}%` }}
                    className="absolute -ml-1 -mt-1 h-2 w-2 rounded-full bg-[#7ee6bd]/70"
                  />
                ))}
              </div>
              <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-[#45c59b]/40 bg-[#10211d] shadow-[0_0_60px_rgba(69,197,155,.25)]">
                <Motion.div animate={{ rotate: [0, 12, -8, 0], scale: [1, 1.08, 1] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>
                  <Sparkles className="h-9 w-9 text-[#45c59b]" />
                </Motion.div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <Motion.div
              className="relative h-56"
              viewport={{ once: false, amount: 0.6 }}
              onViewportEnter={() => setPlaying(true)}
              onViewportLeave={() => setPlaying(false)}
            >
              {INSIGHTS.map((item, i) => <InsightCard key={item.tag} item={item} index={i} active={active} />)}
            </Motion.div>
            <div className="mt-8 flex gap-2">
              {INSIGHTS.map((item, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  aria-label={`Show ${item.tag.toLowerCase()}`}
                  aria-current={i === active}
                  className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/15"
                >
                  {/* past cards are full, the active one fills over the cycle */}
                  <Motion.span
                    key={i === active ? `on-${active}` : `off-${i}`}
                    className="absolute inset-y-0 left-0 rounded-full bg-[#45c59b]"
                    initial={{ width: i < active ? "100%" : "0%" }}
                    animate={{ width: i <= active ? "100%" : "0%" }}
                    transition={i === active && playing ? { duration: CYCLE_MS / 1000, ease: "linear" } : { duration: 0.3 }}
                  />
                </button>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
