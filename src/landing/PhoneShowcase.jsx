import { motion as Motion, useTransform } from "framer-motion";
import { Home, Moon, Sparkles, User } from "lucide-react";
import { Kicker, Reveal, useLocalScroll } from "./shared";

function PhoneFrame({ children }) {
  return (
    <div className="relative h-[400px] w-[200px] rounded-[2.4rem] border-[6px] border-[#0d1b17] bg-[#10211d] p-2 shadow-[0_40px_100px_rgba(0,0,0,.55),0_0_0_1px_rgba(255,255,255,.06)] sm:h-[520px] sm:w-[260px]">
      <div className="absolute left-1/2 top-3.5 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-[#0d1b17]" />
      <div className="relative h-full w-full overflow-hidden rounded-[1.9rem] bg-[#f2f7f3] p-5 pt-9 text-[#10211d]">
        {children}
        {/* app tab bar */}
        <div className="absolute inset-x-3 bottom-3 hidden items-center sm:flex justify-around rounded-2xl bg-white/90 py-2.5 shadow-[0_4px_20px_rgba(16,33,29,.08)]">
          {[Home, Moon, Sparkles, User].map((TabIcon, i) => (
            <TabIcon key={i} className={`h-4 w-4 ${i === 0 ? "text-[#0d8b68]" : "text-[#9db1a9]"}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

function TodayScreen() {
  return (
    <div>
      <p className="text-xs text-[#6b8077]">Good morning</p>
      <h3 className="mt-1 text-xl font-semibold">Today's health</h3>
      <div className="mt-6 rounded-2xl bg-[#0d8b68] p-5 text-white">
        <p className="text-xs text-white/65">Health score</p>
        <p className="mt-2 text-5xl font-semibold tracking-[-.06em]">87</p>
        <div className="mt-4 h-1.5 rounded-full bg-white/20"><div className="h-full w-[87%] rounded-full bg-[#a5f4ce]" /></div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {[["Steps", "8,426"], ["Heart", "72 bpm"]].map(([l, v]) => (
          <div key={l} className="rounded-2xl bg-white p-3 shadow-sm"><p className="text-[11px] text-[#71837d]">{l}</p><p className="mt-2 text-lg font-semibold">{v}</p></div>
        ))}
      </div>
    </div>
  );
}

function SleepScreen() {
  const bars = [30, 55, 40, 70, 48, 82, 60, 35, 58, 44, 66, 50];
  return (
    <div>
      <Moon className="h-5 w-5 text-[#0d8b68]" />
      <h3 className="mt-4 text-xl font-semibold">Sleep</h3>
      <p className="mt-1 text-4xl font-semibold tracking-[-.05em]">7h 42m</p>
      <div className="mt-6 flex h-24 items-end gap-1.5">
        {bars.map((h, i) => (
          <Motion.div
            key={i}
            initial={{ height: 0 }}
            whileInView={{ height: `${h}%` }}
            viewport={{ once: false, amount: 0.5 }}
            transition={{ delay: 0.2 + i * 0.04, type: "spring", stiffness: 200, damping: 20 }}
            className={`flex-1 rounded-t ${i > 3 && i < 8 ? "bg-[#0d8b68]" : "bg-[#0d8b68]/25"}`}
          />
        ))}
      </div>
      <div className="mt-5 space-y-2 text-xs">
        {[["Deep", "1h 42m", "bg-[#0d8b68]"], ["REM", "1h 58m", "bg-[#45c59b]"], ["Light", "4h 02m", "bg-[#0d8b68]/25"]].map(([l, v, c]) => (
          <div key={l} className="flex items-center justify-between rounded-xl bg-white px-3 py-2 shadow-sm">
            <span className="flex items-center gap-2 text-[#71837d]"><span className={`h-2 w-2 rounded-full ${c}`} />{l}</span>
            <span className="font-semibold">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AIScreen() {
  return (
    <div>
      <Sparkles className="h-5 w-5 text-[#0d8b68]" />
      <h3 className="mt-4 text-xl font-semibold">AI insights</h3>
      <div className="mt-5 rounded-2xl bg-[#dff4e9] p-4 text-sm leading-relaxed text-[#10211d]">
        Your activity was higher than your weekly average today.
      </div>
      <div className="mt-3 rounded-2xl bg-white p-4 text-sm leading-relaxed shadow-sm">
        Your sleep duration improved compared with your recent average.
      </div>
    </div>
  );
}

const PHONES = [
  { label: "Today's health", Screen: TodayScreen },
  { label: "Sleep", Screen: SleepScreen },
  { label: "AI insights", Screen: AIScreen },
];

function Phone({ index, progress }) {
  const Screen = PHONES[index].Screen;
  const n = PHONES.length;
  const step = 1 / n;
  const center = index * step + step / 2;
  const x = useTransform(progress, [center - step, center, center + step], [index === 0 ? -40 : 260, 0, -260]);
  const scale = useTransform(progress, [center - step, center, center + step], [0.85, 1, 0.85]);
  const rotateY = useTransform(progress, [center - step, center, center + step], [18, 0, -18]);
  const opacity = useTransform(progress, [center - step * 0.9, center - step * 0.5, center + step * 0.5, center + step * 0.9], [0, 1, 1, 0]);
  const z = useTransform(progress, [center - step, center, center + step], [0, 30, 0]);

  return (
    <Motion.div style={{ x, scale, rotateY, opacity, zIndex: z }} className="absolute" >
      <PhoneFrame><Screen /></PhoneFrame>
    </Motion.div>
  );
}

function Caption({ index, progress, label }) {
  const step = 1 / PHONES.length;
  const center = index * step + step / 2;
  const opacity = useTransform(progress, [center - step * 0.5, center - step * 0.3, center + step * 0.3, center + step * 0.5], [index === 0 ? 1 : 0, 1, 1, index === PHONES.length - 1 ? 1 : 0]);
  const y = useTransform(progress, [center - step * 0.5, center - step * 0.3], [index === 0 ? 0 : 10, 0]);
  return (
    <Motion.p style={{ opacity, y }} className="jj-mono absolute inset-x-0 text-center text-xs uppercase tracking-[.24em] text-white/55">
      {String(index + 1).padStart(2, "0")} / {String(PHONES.length).padStart(2, "0")} · {label}
    </Motion.p>
  );
}

export default function PhoneShowcase() {
  const [ref, progress] = useLocalScroll(["start start", "end end"]);

  return (
    <section ref={ref} className="jj-dark relative h-[400vh]">
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden px-6" style={{ perspective: 1400 }}>
        <Reveal className="mb-6 text-center sm:mb-8">
          <Kicker index={6} tone="dark">The mobile app</Kicker>
          <h2 className="mt-4 text-4xl font-semibold text-white sm:text-6xl">One app.<br /><span className="text-[#45c59b]">Everything connected.</span></h2>
        </Reveal>
        <div className="relative flex h-[420px] w-full items-center justify-center sm:h-[540px] [@media(min-width:640px)_and_(max-height:820px)]:h-[440px] [@media(min-width:640px)_and_(max-height:820px)]:scale-[.82]">
          <div className="pointer-events-none absolute h-80 w-80 rounded-full bg-[#45c59b]/20 blur-[90px]" />
          {PHONES.map((p, i) => <Phone key={p.label} index={i} progress={progress} />)}
        </div>
        <div className="relative mt-6 h-6 w-full">
          {PHONES.map((p, i) => <Caption key={p.label} index={i} progress={progress} label={p.label} />)}
        </div>
      </div>
    </section>
  );
}
