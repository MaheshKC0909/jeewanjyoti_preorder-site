import { useReducedMotion } from "framer-motion";
import { GLOBAL_STYLES } from "./landing/shared";
import AppHeader from "./components/AppHeader";
import SiteFooter from "./components/SiteFooter";
import CinematicHero from "./landing/CinematicHero";
import WearableReveal from "./landing/WearableReveal";
import HealthModulesGrid from "./landing/HealthModulesGrid";
import HorizontalStory from "./landing/HorizontalStory";
import ImageToDashboard from "./landing/ImageToDashboard";
import HealthScoreRing from "./landing/HealthScoreRing";
import SleepAndHeart from "./landing/SleepAndHeart";
import AIInsight from "./landing/AIInsight";
import FamilyMonitoring from "./landing/FamilyMonitoring";
import PhoneShowcase from "./landing/PhoneShowcase";
import DashboardModules from "./landing/DashboardModules";
import CommunitySection from "./landing/CommunitySection";
import DeviceShowcase from "./landing/DeviceShowcase";
import PreorderBanner from "./landing/PreorderBanner";
import GetStartedBanner from "./landing/GetStartedBanner";
import CareEcosystem from "./landing/CareEcosystem";
import FinalCTA from "./landing/FinalCTA";

const FITNESS_PANELS = [
  { label: "Running", media: "running", tone: "forest", overlay: "dramatic", focus: "45% 35%", live: "148 bpm · 5:52/km", stats: [["Distance", "2.5 km"], ["Time", "16 min"], ["Calories", "210"]] },
  { label: "Walking", media: "walking", tone: "dawn", live: "Cadence 112 spm", route: true, stats: [["Steps", "8,426"], ["Distance", "6.8 km"]] },
  { label: "Cycling", media: "cycling", tone: "ocean", live: "142 bpm · SpO2 97%", stats: [["Distance", "18.4 km"], ["Time", "48 min"], ["Calories", "380"]] },
  { label: "Workout", media: "workout", tone: "electric", overlay: "dramatic", focus: "30% 45%", live: "162 bpm · high intensity", stats: [["Time", "58 min"], ["Calories", "642"]] },
  { label: "Recovery", media: "recoveryFitness", tone: "slate", overlay: "dramatic", focus: "50% 40%", live: "58 bpm · SpO2 98%", stats: [["Heart", "68 bpm"], ["Stress", "Low"]] },
];

export default function DigitalCareLanding() {
  const reduce = useReducedMotion();
  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  const start = () => window.location.assign("/register");

  return (
    <div className="jj-story min-h-screen overflow-x-clip">
      <style>{GLOBAL_STYLES}</style>
      <AppHeader />

      <main id="top">
        <CinematicHero onNavigate={go} onStart={start} />
        <WearableReveal />
        <HealthModulesGrid />
        <ImageToDashboard />
        <HealthScoreRing />
        <SleepAndHeart />
        <HorizontalStory id="fitness" kicker="04 · Movement" heading={["Move your way.", "Track every mile."]} panels={FITNESS_PANELS} />
        <AIInsight />
        <FamilyMonitoring />
        <PhoneShowcase />
        <DashboardModules />
        <CommunitySection />
        <DeviceShowcase />
        <PreorderBanner />
        <GetStartedBanner />
        <CareEcosystem />
        <FinalCTA onStart={start} onNavigate={go} />
      </main>

      <SiteFooter />
    </div>
  );
}
