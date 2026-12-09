import { useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  QrCode,
  Smartphone,
  Sparkles,
  HeartPulse,
} from "lucide-react";

import AppHeader from "../components/AppHeader";
import SiteFooter from "../components/SiteFooter";
import { GLOBAL_STYLES, Reveal } from "../landing/shared";
import { usePrebookingInputs, toAbsolute } from "../lib/prebooking";

function AppQrCard({
  platform,
  store,
  qr,
  url,
  loading,
  icon,
}) {
  return (
    <Motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.25 }}
      className="group relative overflow-hidden rounded-[2rem] border border-black/[0.07] bg-white p-6 shadow-[0_15px_50px_rgba(16,33,29,0.06)] sm:p-8"
    >
      {/* Decorative glow */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-44 w-44 rounded-full bg-[#45c59b]/10 blur-3xl transition-opacity group-hover:opacity-100" />

      <div className="relative">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0d8b68]/10">
              {icon}
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#8a9b94]">
                Download for
              </p>

              <h3 className="mt-0.5 text-lg font-semibold text-[#10211d]">
                {platform}
              </h3>
            </div>
          </div>

          <span className="rounded-full bg-[#f1f7f3] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#0d8b68]">
            {qr ? "Available" : "Soon"}
          </span>
        </div>

        <div className="mt-8 flex justify-center">
          <div className="relative">
            {qr ? (
              <>
                <div className="absolute -inset-3 rounded-[1.5rem] bg-[#45c59b]/10 blur-xl" />

                <div className="relative rounded-[1.5rem] border border-black/[0.07] bg-white p-3 shadow-sm">
                  <img
                    src={qr}
                    alt={`${platform} app QR code`}
                    className="h-44 w-44 rounded-xl object-contain sm:h-48 sm:w-48"
                  />
                </div>
              </>
            ) : (
              <div className="flex h-48 w-48 flex-col items-center justify-center gap-3 rounded-[1.5rem] border border-dashed border-black/10 bg-[#f7faf8]">
                <QrCode
                  className={`h-10 w-10 text-black/20 ${
                    loading ? "animate-pulse" : ""
                  }`}
                />

                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-black/35">
                  {loading ? "Loading" : "Coming soon"}
                </span>
              </div>
            )}
          </div>
        </div>

        <p className="mx-auto mt-6 max-w-[260px] text-center text-xs leading-6 text-[#8a9b94]">
          {qr
            ? "Scan the QR code with your phone camera to install Digital Care."
            : `The ${platform} app will be available here soon.`}
        </p>

        {url && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#10211d] px-5 py-3.5 text-xs font-semibold text-white transition-all hover:bg-[#0d8b68] hover:shadow-lg hover:shadow-[#0d8b68]/20"
          >
            Open {store}

            <ArrowUpRight className="h-4 w-4" />
          </a>
        )}
      </div>
    </Motion.div>
  );
}


export default function GetStarted() {
  const navigate = useNavigate();


  const { inputs, loading } = usePrebookingInputs();

  const androidQr = toAbsolute(inputs?.android_qr);
  const iosQr = toAbsolute(inputs?.ios_qr);

  const hasApp = !!(
    androidQr ||
    iosQr ||
    inputs?.android_url ||
    inputs?.ios_url
  );


  const scrollTo = (id) => {
    document
      .getElementById(id)
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  };

  return (
    <div className="jj-story min-h-screen overflow-x-clip bg-white">
      <style>{GLOBAL_STYLES}</style>

      <AppHeader />

      {/* =====================================================================
          HERO
      ====================================================================== */}

      <section className="jj-dark relative overflow-hidden px-6 pb-24 pt-36 lg:px-10 lg:pb-32 lg:pt-44">
        {/* Background decoration */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-0 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-[#0d8b68]/20 blur-[120px]" />

          <div className="absolute -right-32 top-20 h-72 w-72 rounded-full bg-[#45c59b]/10 blur-[100px]" />

          <div
            className="absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.8) 1px, transparent 1px)",
              backgroundSize: "70px 70px",
            }}
          />
        </div>

        <div className="relative mx-auto max-w-5xl text-center">
          <Reveal>
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-[#45c59b]" />

              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/60">
                Your health, connected
              </span>
            </div>

            <p className="jj-mono mt-8 text-xs uppercase tracking-[0.24em] text-[#45c59b]">
              Downloads
            </p>

            <h1 className="mt-5 text-5xl font-semibold leading-[0.95] tracking-[-0.04em] text-white sm:text-7xl lg:text-[6.2rem]">
              Digital Care
              <br />
              <span className="bg-gradient-to-r from-[#45c59b] to-[#8ce8c8] bg-clip-text text-transparent">
                starts here.
              </span>
            </h1>

            <p className="mx-auto mt-7 max-w-2xl text-[15px] leading-7 text-white/55 sm:text-base">
              Install the Digital Care app on Android or iOS and see all your
              health data in one simple place.
            </p>

            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                onClick={() => scrollTo("app")}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#45c59b] px-7 py-3.5 text-sm font-semibold text-[#10211d] shadow-[0_10px_40px_rgba(69,197,155,0.2)] transition-all hover:scale-[1.02] hover:bg-[#64d7b0]"
              >
                <Smartphone className="h-4 w-4" />
                Download the app
              </button>

            </div>

            <div className="mx-auto mt-12 flex max-w-md flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs text-white/40">
              <span className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-[#45c59b]" />
                Easy setup
              </span>

              <span className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-[#45c59b]" />
                Health insights
              </span>

              <span className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-[#45c59b]" />
                Connected care
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================================
          APP DOWNLOAD
      ====================================================================== */}

      <section
        id="app"
        className="scroll-mt-20 bg-[#f5f8f5] px-6 py-24 lg:px-10 lg:py-32"
      >
        <div className="mx-auto max-w-6xl">
          <div className="grid items-end gap-10 lg:grid-cols-[1fr_auto]">
            <Reveal className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#0d8b68]" />

                <p className="jj-mono text-xs uppercase tracking-[0.24em] text-[#0d8b68]">
                  The Digital Care app
                </p>
              </div>

              <h2 className="mt-5 text-4xl font-semibold leading-[0.98] tracking-[-0.03em] text-[#10211d] sm:text-5xl lg:text-6xl">
                Everything you need,
                <br />
                <span className="text-[#0d8b68]">
                  right in your pocket.
                </span>
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-7 text-[#5c7169]">
                {hasApp || loading
                  ? "Scan the QR code with your phone or open the app store directly to install Digital Care."
                  : "The Digital Care app isn't published to the app stores yet. QR codes will appear here as soon as they're available."}
              </p>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="hidden items-center gap-2 rounded-full border border-black/[0.07] bg-white px-4 py-2 text-xs text-[#5c7169] shadow-sm sm:flex">
                <QrCode className="h-4 w-4 text-[#0d8b68]" />
                Scan & install
              </div>
            </Reveal>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <Reveal>
              <AppQrCard
                platform="Android"
                store="Google Play"
                qr={androidQr}
                url={inputs?.android_url}
                loading={loading}
                icon={<Smartphone className="h-5 w-5 text-[#0d8b68]" />}
              />
            </Reveal>

            <Reveal delay={0.08}>
              <AppQrCard
                platform="iOS"
                store="App Store"
                qr={iosQr}
                url={inputs?.ios_url}
                loading={loading}
                icon={<Smartphone className="h-5 w-5 text-[#0d8b68]" />}
              />
            </Reveal>
          </div>

          <Reveal delay={0.15}>
            <div className="mt-8 flex flex-col items-center justify-between gap-5 rounded-[1.75rem] border border-black/[0.07] bg-white p-6 sm:flex-row sm:px-8">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0d8b68]/10">
                  <HeartPulse className="h-4 w-4 text-[#0d8b68]" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#10211d]">
                    Don't have the app yet?
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[#8a9b94]">
                    You can create your Digital Care account from the web.
                  </p>
                </div>
              </div>

              <Motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate("/register")}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0d8b68] px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#0b775a] sm:w-auto"
              >
                Register on the web
                <ArrowRight className="h-4 w-4" />
              </Motion.button>
            </div>
          </Reveal>
        </div>
      </section>


      <SiteFooter />
    </div>
  );
}
