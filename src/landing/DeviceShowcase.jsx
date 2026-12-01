import { motion as Motion, useTransform } from "framer-motion";
import { Battery, Bluetooth, Droplets, ShieldCheck, Watch } from "lucide-react";
import { Kicker, useLocalScroll, Visual } from "./shared";

const VIEWS = ["deviceFront", "deviceSide", "deviceSensor", "deviceWrist"];
const LABELS = ["Front view", "Side view", "Sensor view", "Angled view"];
// Source photos are landscape product shots; these keep the clasp/module centered
// once cropped into the tall portrait frame below.
const FOCUS = ["40% 55%", "30% 50%", "38% 50%", "46% 50%"];

const SPECS = [
  [Watch, "Continuous monitoring"],
  [ShieldCheck, "Comfortable design"],
  [Bluetooth, "Bluetooth connectivity"],
  [Battery, "Long battery life"],
  [Droplets, "Water resistance"],
];

function View({ id, focus, index, progress }) {
  const n = VIEWS.length;
  const step = 1 / n;
  const start = index * step;
  const end = start + step;
  const first = index === 0;
  const last = index === n - 1;
  // fades overlap across each boundary so there's never a frame with nothing visible
  const opacity = useTransform(progress, [start - 0.04, start + 0.04, end - 0.04, end + 0.04], [first ? 1 : 0, 1, 1, last ? 1 : 0]);
  const rotateY = useTransform(progress, [start, end], [first ? 0 : -14, last ? 0 : 14]);
  const scale = useTransform(progress, [start, start + 0.06, end - 0.06, end], [first ? 1 : 0.94, 1, 1, last ? 1 : 1.04]);
  const filter = useTransform(progress, [start - 0.04, start + 0.04, end - 0.04, end + 0.04], [first ? "blur(0px)" : "blur(8px)", "blur(0px)", "blur(0px)", last ? "blur(0px)" : "blur(8px)"]);

  return (
    <Motion.div style={{ opacity, rotateY, scale, filter }} className="absolute inset-0 flex items-center justify-center">
      <Visual id={id} tone="steel" className="h-[340px] w-[250px] rounded-[2.5rem] shadow-[0_40px_100px_rgba(0,0,0,.5)] ring-1 ring-white/10 sm:h-[500px] sm:w-[340px]" overlay="bottom" focus={focus} grid />
    </Motion.div>
  );
}

function ViewLabel({ label, index, progress }) {
  const step = 1 / VIEWS.length;
  const start = index * step;
  const end = start + step;
  const opacity = useTransform(progress, [start - 0.005, start + 0.02, end - 0.02, end + 0.005], [index === 0 ? 1 : 0, 1, 1, index === VIEWS.length - 1 ? 1 : 0]);
  return <Motion.span style={{ opacity }} className="absolute left-0">{label}</Motion.span>;
}

function Spec({ spec, i, progress }) {
  const [SpecIcon, label] = spec;
  const s = 0.72 + i * 0.04;
  const opacity = useTransform(progress, [s, s + 0.06], [0, 1]);
  const x = useTransform(progress, [s, s + 0.06], [-16, 0]);
  return (
    <Motion.div style={{ opacity, x }} className="flex items-center gap-3 text-white/80">
      <div className="rounded-full bg-white/10 p-2 ring-1 ring-white/10"><SpecIcon className="h-4 w-4 text-[#45c59b]" /></div>
      <span className="text-sm">{label}</span>
    </Motion.div>
  );
}

export default function DeviceShowcase() {
  const [ref, progress] = useLocalScroll(["start start", "end end"]);
  const bar = useTransform(progress, [0, 1], ["0%", "100%"]);

  return (
    <section id="technology" ref={ref} className="jj-dark relative h-[420vh]">
      <div className="sticky top-0 h-screen overflow-hidden" style={{ perspective: 1200 }}>
        <div className="pointer-events-none absolute right-[10%] top-1/2 h-[520px] w-[520px] -translate-y-1/2 rounded-full bg-[#45c59b]/10 blur-[120px]" />
        <div className="relative mx-auto flex h-full max-w-7xl items-center px-6 pt-16 lg:px-10">
          <div className="grid w-full items-center gap-8 lg:grid-cols-2 lg:gap-10">
            <div>
              <Kicker index={9} tone="dark">The device</Kicker>
              <h2 className="mt-5 text-4xl font-semibold leading-[.98] text-white sm:text-7xl">Built to<br /><span className="text-[#45c59b]">stay with you.</span></h2>

              <div className="mt-8 max-w-xs">
                <div className="jj-mono relative h-4 text-[10px] uppercase tracking-[.22em] text-white/50">
                  {LABELS.map((label, i) => <ViewLabel key={label} label={label} index={i} progress={progress} />)}
                </div>
                <div className="mt-2 h-px bg-white/10"><Motion.div style={{ width: bar }} className="h-full bg-[#45c59b]" /></div>
              </div>

              <div className="mt-8 hidden flex-col gap-4 sm:flex">
                {SPECS.map((spec, i) => <Spec key={spec[1]} spec={spec} i={i} progress={progress} />)}
              </div>
            </div>
            <div className="relative h-[360px] sm:h-[520px]">
              {VIEWS.map((id, i) => <View key={id} id={id} focus={FOCUS[i]} index={i} progress={progress} />)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
