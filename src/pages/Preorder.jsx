import { useState } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ShoppingBag,
} from "lucide-react";

import AppHeader from "../components/AppHeader";
import SiteFooter, { SUPPORT_EMAIL } from "../components/SiteFooter";
import { GLOBAL_STYLES, Reveal, Visual } from "../landing/shared";
import { usePrebookingInputs, hostLabel } from "../lib/prebooking";

// There is no live pre-order API right now (the old http://103.118.16.251:8002/preorder/
// service is offline), so the form opens a prefilled email to the support team.
// When a backend endpoint exists, set it here and the form will POST to it instead.
const PREORDER_ENDPOINT = null;

const STEPS = [
  ["01", "Send your pre-order", "Fill in the form below — it takes under a minute."],
  ["02", "We confirm with you", "Our team contacts you to confirm price, payment and delivery."],
  ["03", "Delivered to your door", "Your band arrives ready to pair with the app."],
];

const EMPTY = { name: "", phone: "", email: "", city: "", quantity: "1", message: "" };

function Field({ label, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-[.12em] text-[#8a9b94]">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-[15px] text-[#10211d] outline-none transition placeholder:text-[#a8b6b0] focus:border-[#0d8b68] focus:ring-4 focus:ring-[#0d8b68]/10 disabled:opacity-60";

function PreorderForm() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState(null); // null | "sending" | "sent" | "emailed" | "error"
  const [error, setError] = useState("");

  const change = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (status === "error") setStatus(null);
  };

  const emailBody = () =>
    [
      "Hello Digital Care team,",
      "",
      "I would like to pre-order the Digital Care wearable.",
      "",
      `Name: ${form.name}`,
      `Phone: ${form.phone}`,
      `Email: ${form.email}`,
      `City / delivery area: ${form.city}`,
      `Quantity: ${form.quantity}`,
      form.message ? `\nMessage: ${form.message}` : "",
    ].join("\n");

  const submit = async (e) => {
    e.preventDefault();

    if (!PREORDER_ENDPOINT) {
      const subject = `Pre-order: Digital Care wearable (${form.quantity}) — ${form.name}`;
      window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailBody())}`;
      setStatus("emailed");
      return;
    }

    setStatus("sending");
    setError("");
    try {
      const res = await fetch(PREORDER_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, quantity: Number(form.quantity) }),
      });
      if (!res.ok) {
        let data = {};
        try { data = await res.json(); } catch { /* ignore */ }
        throw new Error(data.detail || data.message || `The pre-order didn't go through (error ${res.status}).`);
      }
      setStatus("sent");
      setForm(EMPTY);
    } catch (err) {
      setStatus("error");
      setError(err.message || "No connection to the server. Check your network and try again.");
    }
  };

  const sending = status === "sending";

  return (
    <div className="rounded-[2rem] border border-black/[0.07] bg-white p-6 shadow-[0_20px_60px_rgba(16,33,29,0.07)] sm:p-9">
      <AnimatePresence mode="wait">
        {status === "sent" || status === "emailed" ? (
          <Motion.div key="done" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="py-6 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#0d8b68] text-white">
              <Check className="h-6 w-6" />
            </span>
            <h3 className="mt-6 text-2xl font-semibold text-[#10211d]">
              {status === "sent" ? "Pre-order received." : "Almost done — send the email."}
            </h3>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-[#5c7169]">
              {status === "sent"
                ? "Our team will contact you within one business day to confirm your order."
                : <>Your email app should have opened with your pre-order filled in. Press send and our team will reply within one business day. If nothing opened, email us at <a className="font-semibold text-[#0d8b68]" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</>}
            </p>
            <button
              onClick={() => setStatus(null)}
              className="mt-7 rounded-full border border-black/10 px-5 py-2.5 text-xs font-semibold text-[#10211d] hover:border-[#0d8b68]/40 hover:text-[#0d8b68]"
            >
              Back to the form
            </button>
          </Motion.div>
        ) : (
          <Motion.form key="form" onSubmit={submit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full name">
                <input name="name" value={form.name} onChange={change} required disabled={sending} placeholder="Your name" autoComplete="name" className={inputClass} />
              </Field>
              <Field label="Phone">
                <input name="phone" type="tel" value={form.phone} onChange={change} required disabled={sending} placeholder="+977 98XXXXXXXX" autoComplete="tel" className={inputClass} />
              </Field>
            </div>
            <Field label="Email">
              <input name="email" type="email" value={form.email} onChange={change} required disabled={sending} placeholder="you@example.com" autoComplete="email" className={inputClass} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-[1fr_140px]">
              <Field label="City / delivery area">
                <input name="city" value={form.city} onChange={change} required disabled={sending} placeholder="e.g. Kathmandu" autoComplete="address-level2" className={inputClass} />
              </Field>
              <Field label="Quantity">
                <select name="quantity" value={form.quantity} onChange={change} disabled={sending} className={inputClass}>
                  {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </Field>
            </div>
            <Field label="Message (optional)">
              <textarea name="message" rows={3} value={form.message} onChange={change} disabled={sending} placeholder="Anything we should know?" className={inputClass} />
            </Field>

            {status === "error" && (
              <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
            )}

            <button
              type="submit"
              disabled={sending}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0d8b68] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#0b775a] disabled:opacity-60"
            >
              {sending ? "Sending…" : <>Send pre-order <ArrowRight className="h-4 w-4" /></>}
            </button>
            <p className="text-center text-xs text-[#8a9b94]">No payment today. We'll confirm everything with you first.</p>
          </Motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Preorder() {
  const { buyLinks } = usePrebookingInputs();
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="jj-story min-h-screen overflow-x-clip bg-white">
      <style>{GLOBAL_STYLES}</style>
      <AppHeader />

      {/* HERO */}
      <section className="jj-dark relative overflow-hidden px-6 pb-20 pt-32 lg:px-10 lg:pb-28 lg:pt-40">
        <div className="pointer-events-none absolute left-1/3 top-0 h-[480px] w-[640px] -translate-x-1/2 rounded-full bg-[#0d8b68]/20 blur-[120px]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <p className="jj-mono text-xs uppercase tracking-[.24em] text-[#45c59b]">Buy &amp; pre-order</p>
            <h1 className="mt-5 text-5xl font-semibold leading-[.95] text-white sm:text-7xl">
              Your health,<br />
              <span className="bg-gradient-to-r from-[#45c59b] to-[#8ce8c8] bg-clip-text text-transparent">on your wrist.</span>
            </h1>
            <p className="mt-6 max-w-md text-[15px] leading-7 text-white/55">
              The Digital Care wearable tracks heart rate, SpO2, sleep and activity, and
              shares it with the people who care for you.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => scrollTo("order")}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#45c59b] px-7 py-3.5 text-sm font-semibold text-[#10211d] transition hover:scale-[1.02] hover:bg-[#64d7b0]"
              >
                Pre-order now <ArrowRight className="h-4 w-4" />
              </button>
              {buyLinks.length > 0 && (
                <button
                  onClick={() => scrollTo("stores")}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-7 py-3.5 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/[0.08]"
                >
                  <ShoppingBag className="h-4 w-4" /> Buy from a store
                </button>
              )}
            </div>
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs text-white/45">
              {["Ships within Nepal", "7-day exchange", "No payment today"].map((t) => (
                <span key={t} className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#45c59b]" />{t}</span>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.1} className="overflow-hidden rounded-[2rem] border border-white/10">
            <Visual id="deviceFront" className="h-80 w-full sm:h-[460px]" focus="40% 50%" overlay="bottom" />
          </Reveal>
        </div>
      </section>

      {/* OFFICIAL STORES (only when set in Admin → Inputs) */}
      {buyLinks.length > 0 && (
        <section id="stores" className="scroll-mt-20 bg-white px-6 py-20 lg:px-10 lg:py-28">
          <div className="mx-auto max-w-6xl rounded-[2rem] bg-[#10211d] p-7 sm:p-10">
            <p className="jj-mono text-xs uppercase tracking-[.24em] text-[#45c59b]">Buy now</p>
            <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">Available at official stores</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {buyLinks.map((url, i) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition-colors hover:bg-white/[0.08]"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#45c59b]/10">
                    <ShoppingBag className="h-5 w-5 text-[#45c59b]" />
                  </span>
                  <span className="min-w-0">
                    <span className="jj-mono block text-[10px] uppercase tracking-[.15em] text-white/35">Store {String(i + 1).padStart(2, "0")}</span>
                    <span className="mt-0.5 block truncate text-sm font-semibold text-white">{hostLabel(url)}</span>
                  </span>
                  <ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-white/30 group-hover:text-[#45c59b]" />
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PRE-ORDER FORM */}
      <section id="order" className="scroll-mt-20 bg-[#f5f8f5] px-6 py-20 lg:px-10 lg:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[.85fr_1.15fr] lg:gap-16">
          <Reveal>
            <p className="jj-mono text-xs uppercase tracking-[.24em] text-[#0d8b68]">Pre-order</p>
            <h2 className="mt-5 text-4xl font-semibold leading-[.98] text-[#10211d] sm:text-5xl">
              Reserve yours<br /><span className="text-[#0d8b68]">in a minute.</span>
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-7 text-[#5c7169]">
              Tell us where to reach you. We'll confirm price, payment options and delivery
              before your order is placed.
            </p>

            <ol className="mt-10 space-y-6">
              {STEPS.map(([n, title, body]) => (
                <li key={n} className="flex gap-4">
                  <span className="jj-mono flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-xs font-medium text-[#0d8b68] shadow-sm">{n}</span>
                  <div>
                    <p className="text-[15px] font-semibold text-[#10211d]">{title}</p>
                    <p className="mt-1 text-sm leading-6 text-[#5c7169]">{body}</p>
                  </div>
                </li>
              ))}
            </ol>

          </Reveal>

          <Reveal delay={0.08}>
            <PreorderForm />
          </Reveal>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
