import { useNavigate } from "react-router-dom";
import { ArrowRight, Check, ShoppingBag } from "lucide-react";
import { Kicker, Reveal, Visual } from "./shared";

const PERKS = ["Priority delivery", "No payment today", "Setup help from our team"];

export default function PreorderBanner() {
  const navigate = useNavigate();
  const open = () => { navigate("/preorder"); window.scrollTo({ top: 0 }); };

  return (
    <section id="preorder" className="relative overflow-hidden bg-[#f5f8f5] px-6 py-24 lg:px-10 lg:py-32">
      <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-[#45c59b]/15 blur-[110px]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
        <Reveal className="order-2 overflow-hidden rounded-[2rem] border border-black/10 bg-[#10211d] lg:order-1">
          <Visual id="deviceWrist" className="h-80 w-full sm:h-[440px]" focus="46% 50%" overlay="bottom" />
        </Reveal>

        <Reveal delay={0.08} className="order-1 lg:order-2">
          <Kicker>Buy &amp; pre-order</Kicker>
          <h2 className="mt-5 text-5xl font-semibold leading-[.98] sm:text-6xl">
            Reserve your<br /><span className="text-[#0d8b68]">Digital Care band.</span>
          </h2>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[#5c7169]">
            Buy from an official store, or pre-order and our team will confirm pricing
            and delivery with you before anything is charged.
          </p>

          <ul className="mt-7 space-y-3">
            {PERKS.map((p) => (
              <li key={p} className="flex items-center gap-3 text-sm text-[#10211d]">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0d8b68]/10">
                  <Check className="h-3.5 w-3.5 text-[#0d8b68]" />
                </span>
                {p}
              </li>
            ))}
          </ul>

          <div className="mt-9 flex flex-wrap gap-3">
            <button
              onClick={open}
              className="inline-flex items-center gap-2 rounded-full bg-[#0d8b68] px-7 py-3.5 text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
            >
              <ShoppingBag className="h-4 w-4" /> Buy / Pre-order <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
