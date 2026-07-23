import { useState, useEffect } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { useTranslate } from "../i18n/context";

function TypewriterLogo() {
  const full = "ProgramEase";
  const [displayed, setDisplayed] = useState("");

  useEffect(() => {
    let dir: "fwd" | "bwd" = "fwd";
    let i = 0;
    let mounted = true;

    const tick = () => {
      if (!mounted) return;
      if (dir === "fwd") {
        i++;
        setDisplayed(full.slice(0, i));
        if (i >= full.length) {
          dir = "bwd";
          setTimeout(tick, 2000);
          return;
        }
      } else {
        i--;
        setDisplayed(full.slice(0, i));
        if (i <= 0) {
          dir = "fwd";
          setTimeout(tick, 1500);
          return;
        }
      }
      setTimeout(tick, 80);
    };

    const start = setTimeout(tick, 1500);
    return () => {
      mounted = false;
      clearTimeout(start);
    };
  }, []);

  const split = displayed.split(/(?=Ease)/);

  return (
    <span>
      <span className="text-white/90">{split[0]}</span>
      {split[1] && (
        <span
          className="text-cyan"
          style={{ textShadow: "0 0 20px rgba(0,255,247,0.5)" }}
        >
          {split[1]}
        </span>
      )}
      <span
        className="inline-block w-[2px] h-[0.85em] bg-cyan ml-0.5 animate-pulse rounded-full align-middle"
        style={{ boxShadow: "0 0 10px rgba(0,255,247,0.6)" }}
      />
    </span>
  );
}

const langs = [
  { code: "en" as const, label: "EN" },
  { code: "fr" as const, label: "FR" },
  { code: "ar" as const, label: "AR" },
];

export default function Navigation() {
  const { t, lang, setLang } = useTranslate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progressScale = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMobileOpen(false);
  };

  const navItems = [
    { label: t("nav.home"), id: "hero" },
    { label: t("nav.solution"), id: "solution" },
    { label: t("nav.roadmap"), id: "roadmap" },
    { label: t("nav.demo"), id: "cta" },
  ];

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-deep/90 backdrop-blur-2xl border-b border-cyan/[0.04] shadow-lg shadow-cyan/5"
          : "bg-gradient-to-b from-deep/80 to-transparent"
      }`}
    >
      {/* Progress bar */}
      <motion.div
        className="absolute left-0 top-0 h-[2px] bg-gradient-to-r from-magenta via-cyan to-magenta origin-left z-50"
        style={{ scaleX: progressScale }}
      />
      <motion.div
        className="absolute left-0 -top-[1px] h-[6px] bg-gradient-to-r from-transparent via-cyan/20 to-transparent blur-md origin-left z-40 pointer-events-none"
        style={{ scaleX: progressScale, filter: "blur(4px)" }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <button
            onClick={() => scrollTo("hero")}
            className="flex items-center gap-2.5 text-xl font-bold cursor-pointer"
          >
            <span className="text-white/90">
              <TypewriterLogo />
            </span>
          </button>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <motion.button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                whileHover={{ y: -1 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className="relative text-sm text-white/50 hover:text-white/90 transition-colors cursor-pointer tracking-wide px-3 py-2 rounded-lg hover:bg-white/[0.03]"
              >
                {item.label}
              </motion.button>
            ))}

            {/* Language */}
            <div className="flex items-center gap-0.5 border-l border-white/8 ml-3 pl-3">
              {langs.map((l) => (
                <motion.button
                  key={l.code}
                  onClick={() => setLang(l.code)}
                  whileHover={{ y: -1 }}
                  className={`text-xs font-semibold px-2 py-1 rounded transition-all ${
                    lang === l.code
                      ? "text-cyan bg-cyan/10"
                      : "text-white/30 hover:text-white/60"
                  }`}
                >
                  {l.label}
                </motion.button>
              ))}
            </div>

            {/* CTA */}
            <motion.button
              onClick={() => scrollTo("cta")}
              whileHover={{
                scale: 1.04,
                boxShadow: "0 0 40px rgba(0,255,247,0.4)",
              }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="ml-4 text-sm px-5 py-2 rounded-xl bg-gradient-to-r from-cyan to-magenta text-black font-bold cursor-pointer shadow-sm shadow-cyan/20"
            >
              {t("nav.bookDemo")}
            </motion.button>
          </nav>

          {/* Mobile hamburger */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              className="text-white/70 p-2"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                {mobileOpen ? (
                  <path d="M18 6L6 18M6 6l12 12" />
                ) : (
                  <path d="M3 12h18M3 6h18M3 18h18" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden bg-deep/95 backdrop-blur-2xl border-t border-white/5"
          >
            <div className="px-4 py-4 space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollTo(item.id)}
                  className="block text-sm text-white/50 hover:text-white/90 transition-colors py-2.5 w-full text-left cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
              <div className="flex items-center gap-2 py-2 border-t border-white/5 pt-4 mt-2">
                {langs.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => {
                      setLang(l.code);
                      setMobileOpen(false);
                    }}
                    className={`text-xs font-semibold px-3 py-1.5 rounded transition-all ${
                      lang === l.code
                        ? "text-cyan bg-cyan/10"
                        : "text-white/30 hover:text-white/60"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
              <button
                onClick={() => scrollTo("cta")}
                className="block w-full text-center text-sm px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan to-magenta text-black font-bold cursor-pointer shadow-sm shadow-cyan/10 mt-2"
              >
                {t("nav.bookDemo")}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
