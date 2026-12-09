import { useLocation, useNavigate } from "react-router-dom";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import jjlogo from "../assets/jjlogo.png";

export const SUPPORT_EMAIL = "support@digitalcare.care";

// Sections on the landing page (ids live in src/landing/*)
const EXPLORE = [
  ["Health monitoring", "data"],
  ["Fitness", "fitness"],
  ["Family care", "family"],
  ["AI insights", "ai"],
  ["Community", "community"],
];

const PAGES = [
  ["Leaderboard", "/leaderboard"],
  ["Blogs", "/blogs"],
  ["Pre-order", "/preorder"],
  ["Downloads", "/downloads"],
  ["Create account", "/register"],
  ["Login", "/login"],
];

const LEGAL = [
  ["Privacy Policy", "/privacy"],
  ["Terms of Service", "/terms"],
];

export default function SiteFooter() {
  const location = useLocation();
  const navigate = useNavigate();

  // Same cross-page scrolling as AppHeader: AppHeader on "/" reads state.scrollTo
  const goToSection = (id) => {
    if (location.pathname === "/") {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/", { state: { scrollTo: `#${id}` } });
    }
  };

  const goToPage = (path, e) => {
    e.preventDefault();
    navigate(path);
    window.scrollTo({ top: 0 });
  };

  const linkClass = "text-left text-sm text-white/55 transition-colors hover:text-[#45c59b]";
  const headingClass = "font-mono text-[10px] uppercase tracking-[.2em] text-white/35";

  return (
    <footer
      id="contact"
      className="border-t border-white/10 bg-[#10211d] px-6 py-14 text-[#f4f8f5] lg:px-10"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        {/* Brand */}
        <div>
          <a href="/" onClick={(e) => goToPage("/", e)} className="inline-flex items-center gap-3">
            <img src={jjlogo} alt="Digital Care" className="h-9 w-9 rounded-xl" />
            <span className="font-semibold tracking-[.14em]">DIGITAL CARE</span>
          </a>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/45">
            Your health, always connected. Digital care for the people and patterns that matter.
          </p>
        </div>

        {/* Explore */}
        <div>
          <p className={headingClass}>Explore</p>
          <ul className="mt-5 space-y-3">
            {EXPLORE.map(([label, id]) => (
              <li key={id}>
                <button onClick={() => goToSection(id)} className={linkClass}>{label}</button>
              </li>
            ))}
          </ul>
        </div>

        {/* Pages */}
        <div>
          <p className={headingClass}>Digital Care</p>
          <ul className="mt-5 space-y-3">
            {PAGES.map(([label, path]) => (
              <li key={path}>
                <a href={path} onClick={(e) => goToPage(path, e)} className={linkClass}>{label}</a>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <p className={headingClass}>Contact</p>
          <div className="mt-5 space-y-3">
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 transition-colors hover:bg-white/[0.08]"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#45c59b]/10">
                <Mail className="h-4 w-4 text-[#45c59b]" />
              </span>
              <span className="min-w-0">
                <span className="block text-[10px] uppercase tracking-[.12em] text-white/35">Email</span>
                <span className="block truncate text-sm font-medium text-white">{SUPPORT_EMAIL}</span>
              </span>
              <ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-white/30 transition-colors group-hover:text-[#45c59b]" />
            </a>
            <div className="flex items-center gap-3 px-3.5 text-sm text-white/55">
              <MapPin className="h-4 w-4 text-[#45c59b]" />
              Nepal
            </div>
            <p className="px-3.5 text-xs text-white/35">We typically reply within one business day.</p>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="mx-auto mt-12 flex max-w-7xl flex-col gap-4 border-t border-white/10 pt-5 text-xs text-white/35 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} Digital Care · Built in Nepal</p>
        <div className="flex gap-6">
          {LEGAL.map(([label, path]) => (
            <a key={path} href={path} onClick={(e) => goToPage(path, e)} className="transition-colors hover:text-[#45c59b]">
              {label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
