import AppHeader from "../components/AppHeader";
import SiteFooter, { SUPPORT_EMAIL } from "../components/SiteFooter";
import { GLOBAL_STYLES } from "../landing/shared";

// NOTE: starter content based on what the site already states (FAQ on /downloads).
// Have it reviewed before relying on it legally.
const CONTENT = {
  privacy: {
    kicker: "Legal",
    title: "Privacy Policy",
    sections: [
      ["What we collect", "When you create a Digital Care account we collect the details you provide, such as your name, email and phone number. When you pair a Digital Care wearable, the app collects health readings like heart rate, SpO2, sleep, steps and activity."],
      ["How we use it", "We use your information to run your account, show your health insights, power features like the leaderboard and family monitoring, and provide support. We do not sell your personal data."],
      ["Who can see your health data", "Your health data is encrypted and shared only with the family members or care contacts you explicitly add. You can remove a contact at any time."],
      ["Your choices", `You can update your account details from the app or dashboard. To request a copy of your data or to delete your account, email us at ${SUPPORT_EMAIL}.`],
      ["Contact", `Questions about this policy can be sent to ${SUPPORT_EMAIL}.`],
    ],
  },
  terms: {
    kicker: "Legal",
    title: "Terms of Service",
    sections: [
      ["Using Digital Care", "By creating an account or using the Digital Care app, website or wearable, you agree to these terms. Keep your login details private; you are responsible for activity on your account."],
      ["Not a medical service", "Digital Care provides wellness insights. It is not a substitute for professional medical advice, diagnosis or treatment. In an emergency, contact your local emergency services."],
      ["Orders and delivery", "We currently ship within Nepal. Pricing, payment options and delivery details are confirmed by our team before your order is placed."],
      ["Returns and exchanges", "Devices can be exchanged within 7 days of delivery if there is a manufacturing issue. Contact support to start a return."],
      ["Changes", "We may update these terms as the service changes. Continued use after an update means you accept the new terms."],
      ["Contact", `Questions about these terms can be sent to ${SUPPORT_EMAIL}.`],
    ],
  },
};

export default function LegalPage({ type }) {
  const page = CONTENT[type];

  return (
    <div className="jj-story min-h-screen overflow-x-clip bg-white">
      <style>{GLOBAL_STYLES}</style>
      <AppHeader />

      <section className="jj-dark px-6 pb-16 pt-36 lg:px-10 lg:pt-44">
        <div className="mx-auto max-w-3xl">
          <p className="jj-mono text-xs uppercase tracking-[.24em] text-[#45c59b]">{page.kicker}</p>
          <h1 className="mt-5 text-5xl font-semibold leading-[.98] text-white sm:text-6xl">{page.title}</h1>
        </div>
      </section>

      <main className="bg-white px-6 py-16 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-3xl space-y-10">
          {page.sections.map(([heading, body]) => (
            <section key={heading}>
              <h2 className="text-xl font-semibold text-[#10211d]">{heading}</h2>
              <p className="mt-3 text-[15px] leading-7 text-[#5c7169]">{body}</p>
            </section>
          ))}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
