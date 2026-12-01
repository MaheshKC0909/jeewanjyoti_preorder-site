import { motion as Motion } from "framer-motion";
import { Activity, Droplets, Flame, Gauge, Heart, MapPin, Moon, Trophy, Waves } from "lucide-react";
import { EASE, Kicker, Reveal } from "./shared";

// Cards drift in from around the grid and "snap" into place. Distances are kept
// modest so nothing flies in from off-screen on phones.
const DIRECTIONS = [
  { x: 0, y: 40 }, { x: 80, y: -40 }, { x: 100, y: 0 }, { x: -80, y: 40 },
  { x: 0, y: 60 }, { x: 80, y: 40 }, { x: -80, y: 60 }, { x: 0, y: 80 }, { x: 80, y: 60 },
];

// 2x2 hero tile + 8 singles = 12 cells → fills 2- and 3-column grids with no gaps.
const MODULES = [
  { label: "Health score", value: "87", Icon: Trophy, hero: true },
  { label: "Sleep", value: "7h 42m", Icon: Moon },
  { label: "Heart rate", value: "72 bpm", Icon: Heart },
  { label: "Steps", value: "8,426", Icon: Activity },
  { label: "Calories", value: "642", Icon: Flame },
  { label: "Distance", value: "6.8 km", Icon: MapPin },
  { label: "Blood oxygen", value: "98%", Icon: Droplets },
  { label: "HRV", value: "64 ms", Icon: Waves },
  { label: "Stress", value: "Low", Icon: Gauge },
];

const R = 52;
const C = 2 * Math.PI * R;

function HeroRing() {
  return (
    <svg viewBox="0 0 120 120" className="h-32 w-32 -rotate-90 sm:h-40 sm:w-40">
      <circle cx="60" cy="60" r={R} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="8" />
      <Motion.circle
        cx="60" cy="60" r={R} fill="none" stroke="#45c59b" strokeWidth="8" strokeLinecap="round"
        strokeDasharray={C}
        initial={{ strokeDashoffset: C }}
        whileInView={{ strokeDashoffset: C * (1 - 0.87) }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 1.6, delay: 0.3, ease: EASE }}
      />
    </svg>
  );
}

export default function DashboardModules() {
  return (
    <section className="px-6 py-24 lg:px-10 lg:py-36">
      <div className="mx-auto max-w-6xl">
        <Reveal className="text-center">
          <Kicker index={7}>Data, organized</Kicker>
          <h2 className="mt-5 text-4xl font-semibold sm:text-6xl">Data <span className="text-[#0d8b68]">→</span> Organized <span className="text-[#0d8b68]">→</span> Understood.</h2>
        </Reveal>

        <div className="mt-16 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
          {MODULES.map((m, i) => (
            <Motion.div
              key={m.label}
              initial={{ opacity: 0, x: DIRECTIONS[i].x, y: DIRECTIONS[i].y, scale: 0.9, filter: "blur(6px)" }}
              whileInView={{ opacity: 1, x: 0, y: 0, scale: 1, filter: "blur(0px)" }}
              whileHover={{ y: -4, transition: { type: "spring", stiffness: 300, damping: 20 } }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: i * 0.06, ease: EASE }}
              className={
                m.hero
                  ? "relative col-span-2 row-span-2 flex flex-col justify-between overflow-hidden rounded-[1.6rem] bg-[#10211d] p-7 text-white sm:p-8"
                  : "rounded-[1.6rem] bg-white p-5 shadow-sm transition-shadow hover:shadow-lg sm:p-6"
              }
            >
              {m.hero ? (
                <>
                  <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#45c59b]/15 blur-3xl" />
                  <div className="relative flex items-start justify-between">
                    <div>
                      <m.Icon className="h-5 w-5 text-[#45c59b]" />
                      <p className="jj-mono mt-5 text-[10px] uppercase tracking-[.2em] text-white/45">{m.label}</p>
                    </div>
                    <span className="jj-mono rounded-full bg-[#45c59b]/15 px-3 py-1 text-[10px] uppercase tracking-[.16em] text-[#45c59b]">Today</span>
                  </div>
                  <div className="relative mt-6 flex items-center gap-6 sm:gap-8">
                    <div className="relative">
                      <HeroRing />
                      <p className="absolute inset-0 flex items-center justify-center text-4xl font-semibold tracking-[-.05em] sm:text-5xl">{m.value}</p>
                    </div>
                    <p className="max-w-[14rem] text-sm leading-relaxed text-white/55">Sleep, activity, recovery and heart signals, combined into one daily number.</p>
                  </div>
                </>
              ) : (
                <>
                  <m.Icon className="h-5 w-5 text-[#0d8b68]" />
                  <p className="jj-mono mt-5 text-[10px] uppercase tracking-[.2em] text-[#668078]">{m.label}</p>
                  <p className="mt-2 text-2xl font-semibold tracking-[-.05em] sm:text-3xl">{m.value}</p>
                </>
              )}
            </Motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
