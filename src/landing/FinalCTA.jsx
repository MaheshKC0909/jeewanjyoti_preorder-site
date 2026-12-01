import { motion as Motion, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { MaskLine, useLocalScroll, Visual } from "./shared";

const IMAGES = [
  { id: "finalParent", label: "parent", tone: "ember" },
  { id: "finalYoungAdult", label: "young adult", tone: "electric" },
  { id: "finalAthlete", label: "athlete", tone: "ocean" },
  { id: "finalFamily", label: "family", tone: "forest" },
];

const LINES = [
  "It's understanding your body.",
  "It's staying active.",
  "It's caring for family.",
  "It's knowing more about your everyday health.",
];

function CrossfadeImage({ img, index, progress }) {
  const n = IMAGES.length;
  const step = 1 / n;
  const start = index * step;
  const end = start + step;
  const first = index === 0;
  const last = index === n - 1;
  // first image is already showing when the section pins, the last one stays —
  // otherwise the light page background flashes behind the white text.
  const opacity = useTransform(progress, [start, start + 0.06, end - 0.02, end + 0.04], [first ? 1 : 0, 1, 1, last ? 1 : 0]);
  const scale = useTransform(progress, [start - step * 0.3, end + step * 0.3], [1.14, 1]);
  return (
    <Motion.div style={{ opacity }} className="absolute inset-0">
      <Motion.div style={{ scale }} className="h-full w-full">
        <Visual id={img.id} tone={img.tone} className="h-full w-full" overlay="none" />
      </Motion.div>
    </Motion.div>
  );
}

export default function FinalCTA({ onStart, onNavigate }) {
  const [ref, progress] = useLocalScroll(["start start", "end end"]);

  return (
    <section ref={ref} className="jj-void relative h-[280vh]">
      <div className="sticky top-0 h-screen overflow-hidden text-center text-white">
        {IMAGES.map((img, i) => <CrossfadeImage key={img.id} img={img} index={i} progress={progress} />)}
        <div className="absolute inset-0 bg-[radial-gradient(80%_70%_at_50%_50%,rgba(8,19,16,.55),rgba(8,19,16,.85))]" />
        <div className="jj-grid-lines pointer-events-none absolute inset-0 opacity-[.08]" />

        <div className="relative z-10 mx-auto flex h-full max-w-4xl flex-col items-center justify-center px-6">
          <h2 className="text-5xl font-semibold leading-[.95] sm:text-7xl">
            <MaskLine>Health is more</MaskLine>
            <MaskLine delay={0.1} className="text-[#45c59b]">than numbers.</MaskLine>
          </h2>

          <div className="mt-8 space-y-1.5 text-lg text-white/75 sm:text-xl">
            {LINES.map((line, i) => <MaskLine key={line} delay={0.2 + i * 0.08}>{line}</MaskLine>)}
          </div>

          <h3 className="mt-14 text-4xl font-semibold leading-[.95] sm:text-6xl">
            <MaskLine delay={0.55}>Your health.</MaskLine>
            <MaskLine delay={0.65} className="text-[#45c59b]">Always connected.</MaskLine>
          </h3>

          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.85, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 flex flex-wrap justify-center gap-3"
          >
            <button onClick={onStart} className="group relative overflow-hidden rounded-full bg-[#45c59b] px-7 py-4 font-semibold text-[#10211d] shadow-[0_10px_40px_rgba(69,197,155,.4)] transition-transform hover:scale-[1.03]">
              <span className="jj-shimmer pointer-events-none absolute inset-0" />
              <span className="relative">Get started <ArrowRight className="ml-2 inline h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
            </button>
            <button onClick={() => onNavigate("top")} className="rounded-full border border-white/30 px-7 py-4 font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/10">
              Explore Digital Care
            </button>
          </Motion.div>
        </div>
      </div>
    </section>
  );
}
