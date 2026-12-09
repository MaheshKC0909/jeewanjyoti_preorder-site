import { useState, useEffect } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { Menu, X, ArrowRight } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import jjlogo from "../assets/jjlogo.png";

// Design tokens shared with the landing page (see src/landing/shared.jsx)
const MINT = "#45c59b";

export default function AppHeader() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const handle = () => setIsScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handle);
    handle();
    return () => window.removeEventListener('scroll', handle);
  }, []);

  const navItems = [
    { name: 'Home', href: '/' },
    { name: 'Leaderboard', href: '/leaderboard' },
    { name: 'Blogs', href: '/blogs' },
    { name: 'Pre-order', href: '/preorder' },
    { name: 'Downloads', href: '/downloads' },
    { name: 'Contact', href: '/#contact' },
  ];

  // Scroll to a section on the current page
  const scrollToSection = (hash) => {
    const el = document.querySelector(hash);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  // When landing page loads with a scrollTo state, perform the scroll
  // after a brief delay so framer-motion animations have initialised
  useEffect(() => {
    if (location.pathname === '/' && location.state?.scrollTo) {
      const hash = location.state.scrollTo;
      const timer = setTimeout(() => scrollToSection(hash), 120);
      // Clear state so back-navigation doesn't re-trigger the scroll
      navigate('/', { replace: true, state: {} });
      return () => clearTimeout(timer);
    }
  }, [location]);

  const handleNavClick = (href, e) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);

    if (href === location.pathname) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (href.startsWith('/#')) {
      const targetHash = href.substring(1); // e.g. "#pricing"
      // Already on home page, or the section (e.g. the footer's #contact) exists on this page — smooth scroll
      if (location.pathname === '/' || document.querySelector(targetHash)) {
        // Already on home page — smooth scroll
        scrollToSection(targetHash);
      } else {
        // On another page — navigate to home with scroll target in state
        // so we can scroll AFTER the page has rendered (avoids framer-motion race)
        navigate('/', { state: { scrollTo: targetHash } });
      }
    } else {
      navigate(href);
    }
  };

  const handleLogoClick = (e) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate('/');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Pages with a light background get the light header theme
  const LIGHT_PAGES = ['/blogs', '/leaderboard'];
  const isLight = LIGHT_PAGES.includes(location.pathname);

  const headerBg = isLight
    ? isScrolled
      ? 'bg-white/90 backdrop-blur-xl border-b border-black/[0.07] shadow-[0_8px_30px_rgba(16,33,29,.06)]'
      : 'bg-white border-b border-black/[0.05]'
    : isScrolled
      ? 'bg-[#081310]/85 backdrop-blur-xl border-b border-white/10 shadow-[0_8px_30px_rgba(0,0,0,.18)]'
      : 'bg-transparent border-b border-transparent';

  const wordmark = isLight ? 'text-[#10211d]' : 'text-white';
  const linkIdle = isLight ? 'text-[#5c7169] hover:text-[#10211d]' : 'text-white/60 hover:text-white';
  const linkActive = isLight ? 'text-[#0d8b68]' : 'text-white';

  const isActive = (href) => !href.startsWith('/#') && href === location.pathname;

  return (
    <>
      <motion.div
        className="fixed left-0 top-0 z-[60] h-[3px] w-full origin-left"
        style={{ scaleX: progress, backgroundColor: MINT }}
      />
      <motion.header
        initial={{ y: -100 }} animate={{ y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}
        className={`fixed top-0 w-full z-50 transition-all duration-500 ${headerBg}`}
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        <nav className={`px-6 lg:px-10 transition-[padding] duration-300 ${isScrolled ? 'py-2.5' : 'py-4'}`}>
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between gap-6">
              <a href="/" onClick={handleLogoClick} className="flex items-center gap-3 shrink-0">
                <img src={jjlogo} alt="Digital Care" className="h-8 w-8 rounded-lg object-contain" />
                <span className={`text-sm font-semibold tracking-[.14em] whitespace-nowrap ${wordmark}`}>DIGITAL CARE</span>
              </a>

              <div className="hidden lg:flex items-center gap-7 text-sm">
                {navItems.map((item, i) => {
                  const active = isActive(item.href);
                  return (
                    <motion.a key={item.name} href={item.href} onClick={(e) => handleNavClick(item.href, e)}
                      initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                      className={`group relative py-1 transition-colors duration-200 ${active ? linkActive : linkIdle}`}>
                      {item.name}
                      <span className={`absolute -bottom-0.5 left-0 h-px bg-[#45c59b] transition-all duration-300 ${active ? 'w-full' : 'w-0 group-hover:w-full'}`} />
                    </motion.a>
                  );
                })}
              </div>

              <div className="hidden lg:flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => navigate('/login')}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    isLight
                      ? 'text-[#10211d] border border-black/10 hover:border-[#0d8b68]/40 hover:text-[#0d8b68]'
                      : 'text-white border border-white/15 hover:border-white/30 hover:bg-white/[0.06]'
                  }`}>Login</button>
                <button
                  onClick={() => navigate('/register')}
                  className="rounded-full bg-[#45c59b] px-4 py-2 text-sm font-semibold text-[#10211d] transition-transform hover:scale-105">
                  Join us <ArrowRight className="ml-1 inline h-4 w-4" />
                </button>
              </div>

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Toggle menu"
                className={`lg:hidden p-2 rounded-full transition-colors ${isLight ? 'text-[#10211d] hover:bg-black/5' : 'text-white/80 hover:text-white hover:bg-white/10'}`}>
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>

            <AnimatePresence>
              {isMobileMenuOpen && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                  className={`lg:hidden mt-4 rounded-[1.75rem] overflow-hidden border ${
                    isLight
                      ? 'bg-white border-black/[0.07] shadow-[0_20px_50px_rgba(16,33,29,.1)]'
                      : 'bg-[#10211d]/95 backdrop-blur-xl border-white/10'
                  }`}>
                  <div className="py-4">
                    {navItems.map((item) => (
                      <a key={item.name} href={item.href}
                        className={`block px-6 py-3 text-sm font-medium transition-colors ${
                          isLight
                            ? 'text-[#10211d] hover:text-[#0d8b68] hover:bg-[#f5f8f5]'
                            : 'text-white/70 hover:text-[#45c59b] hover:bg-white/[0.04]'
                        } ${isActive(item.href) ? (isLight ? '!text-[#0d8b68]' : '!text-[#45c59b]') : ''}`}
                        onClick={(e) => handleNavClick(item.href, e)}>{item.name}</a>
                    ))}
                    <div className={`mt-4 pt-4 px-6 flex gap-3 border-t ${isLight ? 'border-black/[0.07]' : 'border-white/10'}`}>
                      <button onClick={() => navigate('/login')}
                        className={`flex-1 py-2.5 text-sm font-semibold rounded-full border ${
                          isLight ? 'text-[#10211d] border-black/10' : 'text-white border-white/15'
                        }`}>Login</button>
                      <button onClick={() => navigate('/register')}
                        className="flex-1 py-2.5 text-sm font-semibold bg-[#45c59b] text-[#10211d] rounded-full">Join us</button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>
      </motion.header>
    </>
  );
}
