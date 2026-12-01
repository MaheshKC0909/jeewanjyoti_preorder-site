import { motion as Motion, useReducedMotion } from "framer-motion";
import { Activity, Brain, Heart, MapPin, Smartphone, Users, Watch, Wifi } from "lucide-react";
import { EASE, Kicker, Reveal } from "./shared";

const NODES = [
  { label: "Wearable", Icon: Watch },
  { label: "Mobile app", Icon: Smartphone },
  { label: "AI", Icon: Brain },
  { label: "Health data", Icon: Activity },
  { label: "Family", Icon: Users },
  { label: "Fitness", Icon: Heart },
  { label: "Community", Icon: Wifi },
  { label: "Remote monitoring", Icon: MapPin },
];

const R = 42;
const n = NODES.length;
const POINTS = NODES.map((_, i) => {
  const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
  return { x: 50 + R * Math.cos(angle), y: 50 + R * Math.sin(angle) };
});

export default function CareEcosystem() {
  const reduce = useReducedMotion();

  return (
    <section id="ecosystem" className="relative overflow-hidden bg-[#eef7f1] px-6 py-28 lg:px-10 lg:py-40">
      <div className="mx-auto max-w-5xl text-center">
        <Reveal>
          <Kicker index={11}>The connected system</Kicker>
          <h2 className="mt-5 text-5xl font-semibold leading-[.98] sm:text-7xl">One platform.<br /><span className="text-[#0d8b68]">Connected care.</span></h2>
        </Reveal>

        <div className="relative mx-auto mt-20 aspect-square w-full max-w-[560px]">
          <div className="pointer-events-none absolute inset-[20%] rounded-full bg-[#45c59b]/20 blur-3xl" />

          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible">
            {/* slowly rotating orbit through the nodes */}
            <g className="jj-spin-slow" style={{ transformOrigin: "50px 50px" }}>
              <circle cx="50" cy="50" r={R} fill="none" stroke="#0d8b68" strokeOpacity=".18" strokeWidth=".3" strokeDasharray=".6 1.6" />
            </g>
            <circle cx="50" cy="50" r={R - 14} fill="none" stroke="#0d8b68" strokeOpacity=".08" strokeWidth=".3" />

            {POINTS.map((p, i) => (
              // grow each spoke by animating its end point (pathLength would
              // overwrite the dash pattern, which is why the dashes used to vanish)
              <Motion.line
                key={i}
                x1="50" y1="50"
                stroke="#0d8b68" strokeOpacity=".45" strokeWidth=".5" strokeDasharray="1.6 1.2"
                initial={{ x2: 50, y2: 50 }}
                whileInView={{ x2: p.x, y2: p.y }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8, delay: i * 0.1, ease: EASE }}
              />
            ))}

            {/* data pulses travel from each node into the platform */}
            {!reduce && POINTS.map((p, i) => (
              <Motion.circle
                key={`pulse-${i}`}
                r="1"
                fill="#45c59b"
                initial={{ cx: p.x, cy: p.y, opacity: 0 }}
                animate={{ cx: [p.x, 50], cy: [p.y, 50], opacity: [0, 1, 1, 0] }}
                transition={{ duration: 2.2, delay: 1.2 + i * 0.35, repeat: Infinity, repeatDelay: 1.2, ease: "easeIn" }}
                style={{ filter: "drop-shadow(0 0 1.5px #45c59b)" }}
              />
            ))}
          </svg>

          <Reveal delay={0.1} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="relative flex h-28 w-28 items-center justify-center">
              <span className="jj-pulse-ring absolute inset-0 rounded-full bg-[#0d8b68]/30" />
              <span className="jj-pulse-ring absolute inset-0 rounded-full bg-[#0d8b68]/30" style={{ animationDelay: "1.2s" }} />
              <div className="relative flex h-28 w-28 flex-col items-center justify-center rounded-full bg-[#10211d] text-white shadow-[0_20px_60px_rgba(13,139,104,.35)]">
                <span className="jj-mono text-[9px] uppercase tracking-[.14em] text-[#45c59b]">Platform</span>
                <span className="mt-1 text-sm font-semibold leading-tight">Digital<br />Care</span>
              </div>
            </div>
          </Reveal>

          {NODES.map((node, i) => (
            <Motion.div
              key={node.label}
              initial={{ opacity: 0, scale: 0.6 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: i * 0.1 + 0.3, ease: EASE }}
              style={{ left: `${POINTS[i].x}%`, top: `${POINTS[i].y}%` }}
              className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2"
            >
              <div className="rounded-full bg-white p-3 shadow-md ring-1 ring-[#0d8b68]/10 transition-all duration-300 group-hover:-translate-y-1 group-hover:bg-[#0d8b68] group-hover:shadow-lg">
                <node.Icon className="h-5 w-5 text-[#0d8b68] transition-colors group-hover:text-white" />
              </div>
              <span className="jj-mono max-w-[80px] text-center text-[9px] uppercase leading-tight tracking-[.12em] text-[#63736f]">{node.label}</span>
            </Motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
