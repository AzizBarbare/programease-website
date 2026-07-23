import { useMemo, useState, useEffect, useCallback, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useTranslate } from "../i18n/context";
import type { ChallengeKey } from "../types";
import WalkingGirl from "./WalkingGirl";
import { metrics } from "../data/metrics";

const enigmas: {
  key: ChallengeKey;
  title: string;
  subtitle: string;
  input: string;
  engine: string;
  output: string;
  metric: string;
  metricLabel: string;
  color: "cyan" | "rose" | "purple" | "amber";
}[] = [
  {
    key: "manual",
    title: "Onboarding Gate",
    subtitle: "Client & Program Onboarding",
    input: "KYC docs, contract data",
    engine: "Camunda BPMN orchestration",
    output: "Program + merchant config",
    metric: "2.4s",
    metricLabel: "avg. onboarding",
    color: "cyan",
  },
  {
    key: "visibility",
    title: "Data Stream",
    subtitle: "File Processing (DMS, LIS, Base II)",
    input: "DMS, LIS, CTF/ITF files",
    engine: "SFTP + format parsing",
    output: "Structured transactions",
    metric: "99.97%",
    metricLabel: "file integrity",
    color: "rose",
  },
  {
    key: "compliance",
    title: "Reconciliation Chamber",
    subtitle: "ReconciliEase",
    input: "Multi-source txns",
    engine: "Rule matching + exceptions",
    output: "Reconciled ledgers",
    metric: "98.5%",
    metricLabel: "auto-match rate",
    color: "purple",
  },
  {
    key: "revenue",
    title: "Dispute Labyrinth",
    subtitle: "DisputEase",
    input: "Chargebacks, fraud claims",
    engine: "Mastercom v6 API",
    output: "Resolved disputes",
    metric: "67%",
    metricLabel: "faster resolution",
    color: "amber",
  },
];

function NeonParticles() {
  const dots = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 2.5 + 0.5,
        duration: Math.random() * 15 + 10,
        delay: Math.random() * 10,
        color: ["rgba(0,255,247,", "rgba(255,0,255,", "rgba(57,255,20,"][
          Math.floor(Math.random() * 3)
        ],
      })),
    [],
  );

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {dots.map((d) => (
        <motion.div
          key={d.id}
          className="absolute rounded-full"
          style={{
            left: `${d.x}%`,
            top: `${d.y}%`,
            width: d.size,
            height: d.size,
            backgroundColor: `${d.color}0.3)`,
            boxShadow: `0 0 ${d.size * 6}px ${d.color}0.2)`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0, 0.6, 0],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: d.duration,
            repeat: Infinity,
            delay: d.delay,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

function GlitchText({ text, className }: { text: string; className?: string }) {
  return (
    <span className={`relative inline-block ${className || ""}`}>
      <span className="relative z-10">{text}</span>
      <span
        className="absolute inset-0 z-0 text-crimson opacity-30"
        style={{
          clipPath: "inset(20% 0 60% 0)",
          transform: "translate(-2px, 0)",
          animation: "glitch 3s ease-in-out infinite",
          animationDelay: "0.5s",
        }}
        aria-hidden
      >
        {text}
      </span>
      <span
        className="absolute inset-0 z-0 text-cyan opacity-30"
        style={{
          clipPath: "inset(60% 0 10% 0)",
          transform: "translate(2px, 0)",
          animation: "glitch 3s ease-in-out infinite",
          animationDelay: "1s",
        }}
        aria-hidden
      >
        {text}
      </span>
    </span>
  );
}

function AnimatedHeadline({
  first,
  second,
}: {
  first: string;
  second: string;
}) {
  const [phase, setPhase] = useState<"first" | "typing" | "done">("first");
  const [typed, setTyped] = useState("");

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("typing"), 3000);
    return () => clearTimeout(t1);
  }, []);

  useEffect(() => {
    if (phase !== "typing") return;
    let i = 0;
    const iv = setInterval(
      () => {
        i++;
        setTyped(second.slice(0, i));
        if (i >= second.length) {
          clearInterval(iv);
          setPhase("done");
        }
      },
      55 + Math.random() * 35,
    );
    return () => clearInterval(iv);
  }, [phase, second]);

  return (
    <span className="inline-block min-w-[4ch]">
      <motion.span
        key={phase === "first" ? "first" : "second"}
        initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        {phase === "first" ? (
          <span className="inline-block">
            {first.split("").map((ch, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.03, ease: "easeOut" }}
                className="inline-block"
              >
                {ch === " " ? "\u00A0" : ch}
              </motion.span>
            ))}
          </span>
        ) : (
          <span className="text-gradient">
            {typed}
            {phase === "typing" && (
              <span
                className="inline-block w-[3px] h-[0.85em] bg-gradient-to-b from-cyan to-magenta ml-0.5 align-middle animate-pulse rounded-full"
                style={{ boxShadow: "0 0 10px rgba(0,255,247,0.6)" }}
              />
            )}
          </span>
        )}
      </motion.span>
    </span>
  );
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.3 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" as const },
  },
};

interface Props {
  onChallengeClick: (key: ChallengeKey) => void;
}

export default function Hero({ onChallengeClick }: Props) {
  const { t } = useTranslate();
  const [selectedChallenge, setSelectedChallenge] =
    useState<ChallengeKey | null>(null);
  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 500], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 500], [1, 0.95]);
  const heroBlur = useTransform(scrollY, [0, 500], [0, 4]);

  const handleEnigmaClick = useCallback(
    (key: ChallengeKey) => {
      setSelectedChallenge(key);
      onChallengeClick(key);
    },
    [onChallengeClick],
  );

  return (
    <section className="relative min-h-screen flex items-center justify-center px-4 pt-20 overflow-hidden bg-grid">
      <NeonParticles />

      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-[15%] left-[8%] w-1 h-1 bg-cyan rounded-full"
          style={{
            boxShadow:
              "0 0 12px rgba(0,255,247,0.8), 0 0 40px rgba(0,255,247,0.3)",
          }}
        />
        <div
          className="absolute top-[45%] right-[12%] w-1 h-1 bg-magenta rounded-full"
          style={{
            boxShadow:
              "0 0 12px rgba(255,0,255,0.8), 0 0 40px rgba(255,0,255,0.3)",
          }}
        />
        <div
          className="absolute top-[70%] left-[20%] w-1 h-1 bg-neon-green rounded-full"
          style={{
            boxShadow:
              "0 0 12px rgba(57,255,20,0.8), 0 0 40px rgba(57,255,20,0.3)",
          }}
        />
        <div
          className="absolute top-[30%] left-[55%] w-1 h-1 bg-neon-amber rounded-full"
          style={{
            boxShadow:
              "0 0 12px rgba(255,106,0,0.8), 0 0 40px rgba(255,106,0,0.3)",
          }}
        />
      </div>

      <motion.div
        style={{
          opacity: heroOpacity,
          scale: heroScale,
          filter: `blur(${heroBlur}px)`,
        }}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-6xl mx-auto text-center relative z-10"
      >
        {/* ─── Headline ─── */}
        <motion.h1
          variants={itemVariants}
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight tracking-tight min-h-[1.2em]"
        >
          <AnimatedHeadline
            first={t("hero.headline")}
            second={t("hero.headlineHighlight")}
          />
        </motion.h1>

        <motion.p
          variants={itemVariants}
          className="mt-8 text-xl sm:text-2xl md:text-3xl text-white/50 max-w-4xl mx-auto leading-relaxed font-light tracking-wide px-6 sm:px-10 py-6 sm:py-8 rounded-2xl border border-cyan/8"
          style={{
            backgroundColor: "rgba(0,255,247,0.02)",
            backdropFilter: "blur(12px)",
          }}
        >
          {t("hero.subheadline")}
        </motion.p>

        {/* ─── CTA Buttons ─── */}
        <motion.div
          variants={itemVariants}
          className="mt-8 flex items-center justify-center gap-4"
        >
          <motion.button
            whileHover={{
              scale: 1.04,
              boxShadow: "0 0 50px rgba(0,255,247,0.4)",
            }}
            whileTap={{ scale: 0.97 }}
            onClick={() =>
              document
                .getElementById("cta")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="px-7 py-3 rounded-xl bg-gradient-to-r from-cyan to-magenta text-black font-bold text-sm cursor-pointer"
            style={{ boxShadow: "0 0 30px rgba(0,255,247,0.2)" }}
          >
            Request Demo
          </motion.button>
          <motion.button
            whileHover={{
              scale: 1.04,
              borderColor: "rgba(0,255,247,0.5)",
              boxShadow: "0 0 30px rgba(0,255,247,0.15)",
            }}
            whileTap={{ scale: 0.97 }}
            onClick={() =>
              document
                .getElementById("solution")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="px-7 py-3 rounded-xl border border-cyan/20 text-white/70 text-sm font-medium hover:text-white/90 transition-colors cursor-pointer bg-white/[0.02]"
          >
            Explore Modules
          </motion.button>
        </motion.div>

        {/* ─── Metrics Bar ─── */}
        <motion.div
          variants={itemVariants}
          className="mt-14 pt-8 border-t border-cyan/8"
        >
          <p className="text-[11px] text-cyan/30 uppercase tracking-[0.15em] font-semibold mb-5 font-mono">
            // system metrics
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
            {metrics.map((m) => (
              <Metric key={m.labelKey} value={m.value} label={t(m.labelKey)} />
            ))}
          </div>
        </motion.div>

        {/* ─── Scroll ─── */}
        <motion.div
          variants={itemVariants}
          className="mt-12 flex justify-center"
        >
          <motion.div
            animate={{ y: [0, 8, 0], opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="text-cyan/30 text-xs flex flex-col items-center gap-1 font-mono"
          >
            <span>{t("hero.scroll")}</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </motion.div>
        </motion.div>

        {/* ─── WalkingGirl ─── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="absolute bottom-8 left-8 sm:left-16"
        >
          <WalkingGirl challengeKey={selectedChallenge ?? undefined} />
        </motion.div>
      </motion.div>
    </section>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <p
        className="text-xl sm:text-2xl md:text-3xl font-bold font-mono text-cyan/80"
        style={{ textShadow: "0 0 30px rgba(0,255,247,0.3)" }}
      >
        {value}
      </p>
      <p className="text-xs sm:text-sm text-white/30 uppercase tracking-wider mt-0.5">
        {label}
      </p>
    </div>
  );
}
