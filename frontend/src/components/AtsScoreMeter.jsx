import React, { useState } from "react";
import {
  HiCheckCircle,
  HiExclamationCircle,
  HiSparkles,
  HiChevronDown,
  HiChevronUp,
  HiLightningBolt,
  HiInformationCircle,
} from "react-icons/hi";
import { useLanguage } from "../context/LanguageContext";

export default function AtsScoreMeter({
  atsData,
  onJumpToTab,
  onAutoBoost,
  isBoosting,
}) {
  const { lang, t } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const { score = 0, level = "Needs Work", color = "rose", checklist = [], breakdown = {} } = atsData;

  // Circular progress calculations
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const colorStyles = {
    emerald: {
      text: "text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/30",
      stroke: "#10b981",
      glow: "shadow-emerald-500/20",
    },
    cyan: {
      text: "text-cyan-400",
      bg: "bg-cyan-500/10",
      border: "border-cyan-500/30",
      stroke: "#06b6d4",
      glow: "shadow-cyan-500/20",
    },
    amber: {
      text: "text-amber-400",
      bg: "bg-amber-500/10",
      border: "border-amber-500/30",
      stroke: "#f59e0b",
      glow: "shadow-amber-500/20",
    },
    rose: {
      text: "text-rose-400",
      bg: "bg-rose-500/10",
      border: "border-rose-500/30",
      stroke: "#f43f5e",
      glow: "shadow-rose-500/20",
    },
  }[color] || {
    text: "text-cyan-400",
    bg: "bg-cyan-500/10",
    border: "border-cyan-500/30",
    stroke: "#06b6d4",
    glow: "shadow-cyan-500/20",
  };

  const passedCount = checklist.filter((item) => item.passed).length;

  const getLevelLabel = (lvl) => {
    if (lang !== "bn") return lvl;
    if (lvl === "Elite ATS Candidate") return "এলিট এটিএস ক্যান্ডিডেট";
    if (lvl === "Strong ATS Candidate") return "শক্তিশালী এটিএস রিজিউমে";
    if (lvl === "Moderate Compatibility") return "মাঝারি সামঞ্জস্যপূর্ণ";
    return "উন্নতি প্রয়োজন";
  };

  return (
    <div className="no-print rounded-2xl border border-white/10 bg-slate-900/80 backdrop-blur-xl p-4 shadow-xl transition hover:border-white/20 mb-6">
      {/* Top Banner Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Left: Score Gauge & Description */}
        <div className="flex items-center gap-4">
          {/* Circular SVG Ring */}
          <div className="relative flex items-center justify-center shrink-0">
            <svg className="w-20 h-20 -rotate-90">
              {/* Background track */}
              <circle
                cx="40"
                cy="40"
                r={radius}
                className="stroke-slate-800"
                strokeWidth="7"
                fill="transparent"
              />
              {/* Animated Progress Arc */}
              <circle
                cx="40"
                cy="40"
                r={radius}
                stroke={colorStyles.stroke}
                strokeWidth="7"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-700 ease-out"
              />
            </svg>
            {/* Center Score Label */}
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-xl font-black text-white leading-none tracking-tight">
                {score}
              </span>
              <span className="text-[10px] font-bold text-gray-400 leading-none mt-0.5">
                /100
              </span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${colorStyles.bg} ${colorStyles.text} ${colorStyles.border}`}
              >
                {getLevelLabel(level)}
              </span>
              <span className="text-xs text-gray-400 hidden sm:inline">
                • {passedCount}/{checklist.length} {t("atsMeter.rulesPassed", "ATS rules passed")}
              </span>
            </div>
            <h3 className="text-sm font-bold text-white mt-1">
              {t("atsMeter.meterTitle", "Live ATS Parser Compatibility Meter")}
            </h3>
            <p className="text-xs text-gray-400 max-w-md line-clamp-1">
              {t("atsMeter.meterDesc", "Recalculates in real-time as you type, enforcing action verbs, metrics, and standard headings.")}
            </p>
          </div>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onAutoBoost}
            disabled={isBoosting}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-400 via-cyan-400 to-purple-500 text-slate-950 shadow-lg hover:opacity-95 hover:scale-105 active:scale-95 transition disabled:opacity-50"
            title="Automatically polish bullets, metrics, and summary to achieve 95+ score"
          >
            {isBoosting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-slate-950 border-r-transparent rounded-full animate-spin" />
                <span>{t("atsMeter.optimizingBoost", "Optimizing for 95+...")}</span>
              </>
            ) : (
              <>
                <HiLightningBolt className="text-sm" />
                <span>{t("atsMeter.boostBtn", "⚡ 1-Click 95+ ATS Boost")}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border border-white/10 bg-white/5 hover:bg-white/10 text-gray-200 transition"
          >
            <span>{expanded ? t("atsMeter.hideChecklist", "Hide Checklist") : t("atsMeter.viewChecklist", "View Checklist")}</span>
            {expanded ? <HiChevronUp /> : <HiChevronDown />}
          </button>
        </div>
      </div>

      {/* Expanded Diagnostic Checklist & Breakdown */}
      {expanded && (
        <div className="mt-5 pt-4 border-t border-white/10 space-y-4 animate-in fade-in duration-200">
          {/* Micro-bar category breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
            <div className="p-2 rounded-xl bg-white/[0.03] border border-white/5">
              <span className="text-[10px] uppercase font-bold text-gray-400 block">{lang === "bn" ? "যোগাযোগ" : "Contact"}</span>
              <span className="font-extrabold text-white mt-0.5 block">
                {breakdown.contact?.score || 0} / 15
              </span>
            </div>
            <div className="p-2 rounded-xl bg-white/[0.03] border border-white/5">
              <span className="text-[10px] uppercase font-bold text-gray-400 block">{lang === "bn" ? "সারসংক্ষেপ" : "Summary"}</span>
              <span className="font-extrabold text-white mt-0.5 block">
                {breakdown.summary?.score || 0} / 15
              </span>
            </div>
            <div className="p-2 rounded-xl bg-white/[0.03] border border-white/5">
              <span className="text-[10px] uppercase font-bold text-gray-400 block">{lang === "bn" ? "অভিজ্ঞতা" : "Experience"}</span>
              <span className="font-extrabold text-white mt-0.5 block">
                {breakdown.experience?.score || 0} / 35
              </span>
            </div>
            <div className="p-2 rounded-xl bg-white/[0.03] border border-white/5">
              <span className="text-[10px] uppercase font-bold text-gray-400 block">{lang === "bn" ? "দক্ষতাসমূহ" : "Skills"}</span>
              <span className="font-extrabold text-white mt-0.5 block">
                {breakdown.skills?.score || 0} / 20
              </span>
            </div>
            <div className="p-2 rounded-xl bg-white/[0.03] border border-white/5 col-span-2 sm:col-span-1">
              <span className="text-[10px] uppercase font-bold text-gray-400 block">{lang === "bn" ? "শিক্ষা" : "Education"}</span>
              <span className="font-extrabold text-white mt-0.5 block">
                {breakdown.education?.score || 0} / 15
              </span>
            </div>
          </div>

          {/* Checklist items */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {checklist.map((item, idx) => (
              <div
                key={idx}
                className={`flex items-start justify-between gap-3 p-3 rounded-xl border text-xs transition ${
                  item.passed
                    ? "bg-emerald-500/5 border-emerald-500/20 text-gray-200"
                    : "bg-amber-500/5 border-amber-500/20 text-amber-200"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {item.passed ? (
                    <HiCheckCircle className="text-emerald-400 text-base shrink-0 mt-0.5" />
                  ) : (
                    <HiExclamationCircle className="text-amber-400 text-base shrink-0 mt-0.5" />
                  )}
                  <div>
                    <span className="font-bold block text-white">{item.label}</span>
                    <span className="text-[11px] text-gray-400 block mt-0.5 leading-relaxed">
                      {item.tip}
                    </span>
                  </div>
                </div>

                {!item.passed && onJumpToTab && (
                  <button
                    type="button"
                    onClick={() => onJumpToTab(item.tab)}
                    className="shrink-0 px-2 py-1 rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 font-semibold text-[10px] transition"
                  >
                    {t("atsMeter.fix", "Fix →")}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
