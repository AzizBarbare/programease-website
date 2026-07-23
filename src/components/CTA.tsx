import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslate } from "../i18n/context";
import { WEB3FORMS_KEY } from "../config";
import MagneticButton from "./MagneticButton";

interface Props {
  onCalendlyShow: () => void;
}

export default function CTA({ onCalendlyShow }: Props) {
  const { t } = useTranslate();
  const [showForm, setShowForm] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [reason, setReason] = useState("");
  const [emailError, setEmailError] = useState(false);
  const [nameError, setNameError] = useState(false);
  const [reasonError, setReasonError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (showForm) onCalendlyShow();
  }, [showForm, onCalendlyShow]);

  const validateEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  const handleSend = useCallback(async () => {
    const badEmail = !validateEmail(email);
    const badName = !name.trim();
    const badReason = !reason.trim();
    setEmailError(badEmail);
    setNameError(badName);
    setReasonError(badReason);
    if (badEmail || badName || badReason) return;

    if (!WEB3FORMS_KEY) {
      setSubmitError("Web3Forms key not configured. Update src/config.ts");
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    try {
      const payload = {
        access_key: WEB3FORMS_KEY,
        subject: `Booking - ${name}`,
        from_name: name,
        name,
        email,
        cc: email,
        company: company || "N/A",
        message: reason || "No message",
      };

      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.message || "Submission failed");

      setConfirmed(true);
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }, [name, email, company, reason, t]);

  return (
    <section className="relative py-24 sm:py-32 px-4 overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-cyan/5 blur-[150px] pointer-events-none" />
      <div className="absolute top-1/3 right-[10%] w-2 h-2 rounded-full border border-rose/15"
        style={{ animation: 'softFloat 5s ease-in-out infinite' }} />
      <div className="absolute bottom-1/3 left-[10%] w-1.5 h-1.5 rounded-full bg-purple/10"
        style={{ animation: 'softFloat2 7s ease-in-out infinite 1s' }} />

      <div className="max-w-4xl mx-auto text-center relative z-10">
        <AnimatePresence mode="wait">
          {!showForm ? (
            <motion.div
              key="text"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-6 bg-gradient-to-r from-cyan via-white to-rose bg-clip-text text-transparent">
                {t("cta.headline")}
              </h2>
              <p className="text-lg text-white/40 max-w-2xl mx-auto mb-10">
                {t("cta.subheadline")}
              </p>
              <MagneticButton
                onClick={() => setShowForm(true)}
                className="px-8 py-4 rounded-full bg-gradient-to-r from-cyan to-cyan-dark text-black font-bold text-lg relative cursor-pointer shadow-sm shadow-cyan/10"
              >
                <motion.div
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan to-cyan-dark"
                  animate={{ opacity: [0.2, 0, 0.2], scale: [1, 1.15, 1] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                />
                <span className="relative z-10">{t("cta.button")}</span>
              </MagneticButton>
            </motion.div>
          ) : confirmed ? (
            <motion.div
              key="confirmed"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-2xl border border-rose/15 bg-gradient-to-b from-rose/5 to-cyan/5 p-8 max-w-lg mx-auto relative overflow-hidden"
            >
              <motion.div
                className="absolute -top-10 -right-10 w-20 h-20 rounded-full bg-rose/10 blur-xl"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.div
                className="absolute -bottom-8 -left-8 w-16 h-16 rounded-full bg-cyan/10 blur-xl"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              />
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
                className="relative z-10 text-4xl mb-3"
              >
                <span className="bg-gradient-to-br from-cyan to-rose bg-clip-text text-transparent">✓</span>
              </motion.div>
              <h4 className="relative z-10 text-xl font-bold bg-gradient-to-r from-cyan to-rose bg-clip-text text-transparent mb-2">
                {t("cta.confirmedTitle")}
              </h4>
              <p className="relative z-10 text-xs text-white/35 mt-2">
                {t("cta.confirmedEmail")}
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-lg mx-auto text-left"
            >
              <h3 className="text-2xl font-bold text-center mb-2 bg-gradient-to-r from-cyan via-white to-rose bg-clip-text text-transparent">
                {t("cta.headline")}
              </h3>
              <p className="text-sm text-white/40 text-center mb-8">
                {t("cta.subheadline")}
              </p>

              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-white/60 mb-1.5">
                    {t("cta.nameLabel")} <span className="text-crimson">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setNameError(false);
                    }}
                    placeholder={t("cta.namePlaceholder")}
                    className={`w-full px-4 py-3 rounded-xl bg-white/[0.03] border text-sm text-white/80 placeholder:text-white/20 outline-none transition-all ${
                      nameError
                        ? "border-crimson"
                        : "border-white/10 focus:border-cyan/40"
                    }`}
                  />
                  {nameError && (
                    <p className="mt-1 text-xs text-crimson">
                      {t("cta.nameError")}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/60 mb-1.5">
                    {t("cta.emailLabel")} <span className="text-crimson">*</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setEmailError(false);
                    }}
                    placeholder={t("cta.emailPlaceholder")}
                    className={`w-full px-4 py-3 rounded-xl bg-white/[0.03] border text-sm text-white/80 placeholder:text-white/20 outline-none transition-all ${
                      emailError
                        ? "border-crimson"
                        : "border-white/10 focus:border-cyan/40"
                    }`}
                  />
                  {emailError && (
                    <p className="mt-1 text-xs text-crimson">
                      {t("cta.emailError")}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/60 mb-1.5">
                    {t("cta.companyLabel")}
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder={t("cta.companyPlaceholder")}
                    className="w-full px-4 py-3 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white/80 placeholder:text-white/20 outline-none focus:border-cyan/40 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/60 mb-1.5">
                    {t("cta.reasonLabel")} <span className="text-crimson">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={reason}
                    onChange={(e) => {
                      setReason(e.target.value);
                      setReasonError(false);
                    }}
                    placeholder={t("cta.reasonPlaceholder")}
                    className={`w-full px-4 py-3 rounded-xl bg-white/[0.03] border text-sm text-white/80 placeholder:text-white/20 outline-none transition-all resize-none ${
                      reasonError
                        ? "border-crimson"
                        : "border-white/10 focus:border-cyan/40"
                    }`}
                  />
                  {reasonError && (
                    <p className="mt-1 text-xs text-crimson">
                      {t("cta.reasonError")}
                    </p>
                  )}
                </div>
              </div>

              {submitError && (
                <p className="mt-4 text-xs text-crimson text-center">{submitError}</p>
              )}

              <MagneticButton
                disabled={submitting}
                onClick={handleSend}
                className="mt-8 w-full px-8 py-4 rounded-full bg-gradient-to-r from-cyan to-cyan-dark text-black font-bold text-lg disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer shadow-sm shadow-cyan/10"
              >
                {submitting ? (
                  <>
                    <svg
                      className="animate-spin"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeDasharray="31.4 31.4"
                        strokeLinecap="round"
                      />
                    </svg>
                    Sending...
                  </>
                ) : (
                  t("cta.button")
                )}
              </MagneticButton>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
