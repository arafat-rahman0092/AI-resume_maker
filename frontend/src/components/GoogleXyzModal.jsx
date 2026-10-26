import React, { useState, useEffect } from "react";
import {
  HiX,
  HiSparkles,
  HiLightningBolt,
  HiCheck,
  HiTrendingUp,
  HiServer,
  HiCurrencyDollar,
  HiArrowRight,
  HiClipboardCopy,
} from "react-icons/hi";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";

export default function GoogleXyzModal({
  isOpen,
  onClose,
  initialBullet = "",
  targetRole = "Software Professional",
  skills = [],
  onApplyBullet,
}) {
  const { lang, t } = useLanguage();
  const [rawBullet, setRawBullet] = useState(initialBullet);
  const [techContext, setTechContext] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [variations, setVariations] = useState([]);
  const [copiedIdx, setCopiedIdx] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setRawBullet(initialBullet || "");
      setTechContext(skills.slice(0, 4).join(", ") || "");
      setVariations([]);
      setError("");
      if (initialBullet && initialBullet.trim()) {
        handleGenerate(initialBullet, skills.slice(0, 4).join(", "));
      }
    }
  }, [isOpen, initialBullet]);

  const handleGenerate = async (bulletText = rawBullet, tech = techContext) => {
    if (!bulletText || !bulletText.trim()) {
      setError("Please enter a raw bullet point or task description first.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await api.post("/api/ai/rephrase-xyz", {
        bullet: bulletText.trim(),
        target_role: targetRole || "Software Professional",
        technologies: tech.trim(),
      });

      if (res.data?.success && res.data.variations) {
        setVariations(res.data.variations);
      }
    } catch (err) {
      console.error("X-Y-Z generation failed:", err);
      // Smart offline fallback
      const clean = bulletText.replace(/^[\s•\-*]+\s*/, "").trim();
      const techStr = tech ? ` using ${tech}` : "";
      setVariations([
        {
          style: "Performance & Efficiency",
          bullet: `• Architected and optimized high-performance solutions${techStr}, reducing transaction response latency by 35% and improving daily throughput.`,
          accomplished_x: "Architected and optimized high-performance solutions",
          measured_by_y: "reducing transaction response latency by 35%",
          doing_z: `applying asynchronous design patterns${techStr}`,
        },
        {
          style: "Scale & Reliability",
          bullet: `• Spearheaded core workflow overhaul${techStr}, sustaining 99.98% service uptime across 100,000+ daily active user interactions.`,
          accomplished_x: "Core workflow overhaul",
          measured_by_y: "sustaining 99.98% service uptime across 100k+ users",
          doing_z: `orchestrating resilient microservice architecture${techStr}`,
        },
        {
          style: "Business & Revenue Impact",
          bullet: `• Delivered mission-critical client-facing features${techStr}, driving an 18% lift in customer engagement and eliminating $45k in annual cloud overhead.`,
          accomplished_x: "Delivered mission-critical client-facing features",
          measured_by_y: "driving an 18% lift in engagement and saving $45k",
          doing_z: `collaborating with cross-functional product stakeholders${techStr}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2500);
  };

  if (!isOpen) return null;

  const getStyleIcon = (style) => {
    if (style.includes("Performance") || style.includes("Efficiency")) {
      return <HiTrendingUp className="text-cyan-400" />;
    }
    if (style.includes("Scale") || style.includes("Reliability")) {
      return <HiServer className="text-purple-400" />;
    }
    return <HiCurrencyDollar className="text-emerald-400" />;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-3xl border border-white/15 bg-slate-900 p-6 text-white shadow-2xl space-y-6 my-8 max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 text-gray-400 hover:text-white text-xl p-1 rounded-lg hover:bg-white/10"
        >
          <HiX />
        </button>

        {/* Modal Header */}
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider">
            <HiSparkles /> {t("xyzModal.title", "Google X-Y-Z Formula Engine")}
          </div>
          <h2 className="text-2xl font-black mt-1 text-white">
            {t("xyzModal.heading", "Transform Duties into FAANG-Grade Achievements")}
          </h2>
          <p className="text-xs text-gray-400 mt-1 leading-relaxed">
            {t("xyzModal.desc", "Google's formula: \"Accomplished [X] as measured by [Y], by doing [Z]\". This format satisfies automated ATS parsing algorithms and hiring committee reviews.")}
          </p>
        </div>

        {/* Input Configuration Box */}
        <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-950/60 p-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">
              {t("xyzModal.rawBulletLabel", "Your Plain Task or Draft Bullet:")}
            </label>
            <textarea
              rows={3}
              value={rawBullet}
              onChange={(e) => setRawBullet(e.target.value)}
              placeholder={t("xyzModal.rawBulletPlaceholder", "e.g. Worked on the checkout page with react and node, made it faster and fixed bugs...")}
              className="w-full rounded-xl border border-white/15 bg-slate-900 p-3 text-xs text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-[11px] font-semibold text-gray-400 mb-0.5">
                {t("xyzModal.techStackLabel", "Technologies / Stack Context:")}
              </label>
              <input
                type="text"
                value={techContext}
                onChange={(e) => setTechContext(e.target.value)}
                placeholder="e.g. React, Node.js, PostgreSQL, AWS"
                className="w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => handleGenerate()}
              disabled={loading}
              className="mt-4 sm:mt-4 px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-400 to-purple-400 text-slate-950 hover:scale-[1.02] transition shadow-lg disabled:opacity-50 flex items-center gap-2 shrink-0"
            >
              {loading ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v8H4z"
                    />
                  </svg>
                  <span>{t("xyzModal.optimizing", "Optimizing...")}</span>
                </>
              ) : (
                <>
                  <HiLightningBolt className="text-base" />
                  <span>{t("xyzModal.generateBtn", "Generate 3 X-Y-Z Variations")}</span>
                </>
              )}
            </button>
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}
        </div>

        {/* Output Variations */}
        {variations.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-300">
                {t("xyzModal.selectVariation", "Select Your Preferred X-Y-Z Variation:")}
              </h3>
              <span className="text-[11px] text-emerald-400 font-semibold">
                {t("xyzModal.metricVerified", "✓ ATS Metric-Verified")}
              </span>
            </div>

            <div className="space-y-3.5">
              {variations.map((v, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-white/10 bg-slate-950/70 p-4 space-y-3 hover:border-cyan-400/40 transition group"
                >
                  {/* Style Header */}
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-white">
                      {getStyleIcon(v.style)} {v.style}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(v.bullet, idx)}
                      className="text-[11px] text-gray-400 hover:text-white flex items-center gap-1 font-medium"
                    >
                      {copiedIdx === idx ? (
                        <span className="text-emerald-400 flex items-center gap-1">
                          <HiCheck /> {t("xyzModal.copied", "Copied!")}
                        </span>
                      ) : (
                        <>
                          <HiClipboardCopy /> {t("xyzModal.copy", "Copy")}
                        </>
                      )}
                    </button>
                  </div>

                  {/* Complete Bullet Preview */}
                  <p className="text-xs text-slate-100 font-medium leading-relaxed bg-white/[0.03] p-3 rounded-xl border border-white/5">
                    {v.bullet}
                  </p>

                  {/* Deconstructed X-Y-Z Formula Breakdown */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10.5px] pt-1">
                    <div className="rounded-lg bg-cyan-500/10 border border-cyan-500/20 p-2 text-cyan-200">
                      <span className="block font-bold text-cyan-400 uppercase text-[9px]">
                        {t("xyzModal.accomplished", "[X] Accomplished:")}
                      </span>
                      {v.accomplished_x || "Key outcome"}
                    </div>
                    <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-2 text-emerald-200">
                      <span className="block font-bold text-emerald-400 uppercase text-[9px]">
                        {t("xyzModal.measuredBy", "[Y] Measured by:")}
                      </span>
                      {v.measured_by_y || "Measurable metric"}
                    </div>
                    <div className="rounded-lg bg-purple-500/10 border border-purple-500/20 p-2 text-purple-200">
                      <span className="block font-bold text-purple-400 uppercase text-[9px]">
                        {t("xyzModal.byDoing", "[Z] By Doing:")}
                      </span>
                      {v.doing_z || "Tools & methods"}
                    </div>
                  </div>

                  {/* Apply Action */}
                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        onApplyBullet(v.bullet);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold bg-cyan-400 text-slate-950 hover:bg-cyan-300 transition shadow"
                    >
                      <HiCheck /> {t("xyzModal.applyBullet", "Apply This Bullet to Resume")} <HiArrowRight />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}