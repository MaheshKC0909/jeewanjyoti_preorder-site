import { motion as Motion } from "framer-motion";
import { Heart, MessageCircle, Share2, Trophy } from "lucide-react";
import { EASE, Kicker, Reveal } from "./shared";

const LEADERBOARD = [
  ["Aarav", 92410],
  ["Maya", 88204],
  ["You", 84260],
  ["Sita", 79110],
];
const TOP = LEADERBOARD[0][1];

function GrowBar({ to, className = "", delay = 0 }) {
  return (
    <Motion.div
      initial={{ width: 0 }}
      whileInView={{ width: to }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 1.2, delay, ease: EASE }}
      className={`relative h-full overflow-hidden rounded-full ${className}`}
    >
      <span className="jj-shimmer absolute inset-0" />
    </Motion.div>
  );
}

export default function CommunitySection() {
  return (
    <section id="community" className="jj-dark relative overflow-hidden px-6 py-24 lg:px-10 lg:py-36">
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#45c59b]/10 blur-[120px]" />
      <div className="relative mx-auto max-w-7xl">
        <div className="grid items-end gap-12 lg:grid-cols-2">
          <Reveal className="max-w-2xl">
            <Kicker index={8} tone="dark">Better together</Kicker>
            <h2 className="mt-5 text-5xl font-semibold leading-[.98] text-white sm:text-7xl">Health is better<br /><span className="text-[#45c59b]">together.</span></h2>
          </Reveal>

          <Reveal delay={0.1} className="rounded-[1.8rem] border border-white/10 bg-white/[.05] p-7 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#45c59b] to-[#0d8b68] text-sm font-semibold text-[#10211d]">RT</div>
              <div><p className="text-sm font-semibold text-white">Raj Thapa</p><p className="text-xs text-white/45">2 hours ago</p></div>
            </div>
            <p className="mt-5 text-xl font-medium leading-relaxed text-white">Completed my 10K step challenge. 🎉</p>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[["10,284", "steps"], ["12.4", "km"], ["1,024", "kcal"]].map(([v, l]) => (
                <div key={l} className="rounded-xl bg-white/5 p-3 text-center"><p className="text-lg font-semibold text-white">{v}</p><p className="jj-mono text-[9px] uppercase tracking-[.16em] text-white/40">{l}</p></div>
              ))}
            </div>
            <div className="mt-5 flex gap-6 border-t border-white/10 pt-4 text-sm text-white/55">
              <Motion.span whileHover={{ scale: 1.08 }} className="flex cursor-default items-center gap-2 hover:text-[#45c59b]"><Heart className="h-4 w-4" /> 214</Motion.span>
              <span className="flex items-center gap-2"><MessageCircle className="h-4 w-4" /> 38</span>
              <span className="flex items-center gap-2"><Share2 className="h-4 w-4" /> Share</span>
            </div>
          </Reveal>
        </div>

        <div className="jj-scrollbar-none -mx-6 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
          <Reveal delay={0.05} className="w-[85%] shrink-0 snap-start rounded-[1.8rem] bg-[#0d8b68] p-7 text-white sm:w-[380px] lg:w-auto">
            <p className="jj-mono text-[10px] uppercase tracking-[.18em] text-white/65">30-day walking challenge</p>
            <p className="mt-5 text-3xl font-semibold">1,284 participants</p>
            <div className="mt-8 h-2 rounded-full bg-white/20"><GrowBar to="72%" className="bg-[#a5f4ce]" delay={0.2} /></div>
            <p className="mt-3 text-sm text-white/70">72% complete</p>
          </Reveal>

          <Reveal delay={0.1} className="w-[85%] shrink-0 snap-start rounded-[1.8rem] border border-white/10 bg-white/[.05] p-7 sm:w-[380px] lg:w-auto">
            <p className="jj-mono flex items-center gap-2 text-[10px] uppercase tracking-[.18em] text-[#45c59b]"><Trophy className="h-4 w-4" /> Leaderboard</p>
            <div className="mt-5 space-y-3">
              {LEADERBOARD.map(([name, steps], i) => (
                <div key={name} className={`rounded-xl px-3 py-2 text-sm text-white ${name === "You" ? "bg-[#45c59b]/10 ring-1 ring-[#45c59b]/30" : ""}`}>
                  <div className="flex items-center justify-between">
                    <span><b className="mr-3 text-[#45c59b]">{String(i + 1).padStart(2, "0")}</b>{name}</span>
                    <span className="text-white/45">{steps.toLocaleString("en-US")}</span>
                  </div>
                  <div className="mt-1.5 h-1 rounded-full bg-white/10"><GrowBar to={`${(steps / TOP) * 100}%`} className="bg-[#45c59b]/70" delay={0.2 + i * 0.1} /></div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.15} className="w-[85%] shrink-0 snap-start rounded-[1.8rem] border border-white/10 bg-white/[.05] p-7 sm:w-[380px] lg:w-auto">
            <p className="jj-mono text-[10px] uppercase tracking-[.18em] text-[#45c59b]">This week</p>
            <div className="mt-5 flex -space-x-3">
              {["AK", "MS", "SP"].map((initials, i) => (
                <Motion.div
                  key={initials}
                  initial={{ opacity: 0, x: -12, scale: 0.8 }}
                  whileInView={{ opacity: 1, x: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + i * 0.12, ease: EASE, duration: 0.5 }}
                  className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#10211d] bg-[#1d3a33] text-xs font-semibold text-[#7ee6bd]"
                >
                  {initials}
                </Motion.div>
              ))}
            </div>
            <p className="mt-5 text-3xl font-semibold text-white">3 friends</p>
            <p className="mt-2 text-sm text-white/55">passed their weekly step goal alongside you.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
