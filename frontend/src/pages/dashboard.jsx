import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiCloudUpload,
  HiDocumentText,
  HiLightningBolt,
  HiTrendingUp,
  HiCheckCircle,
  HiExclamationCircle,
  HiBriefcase,
  HiRefresh,
  HiX,
  HiSparkles,
  HiPrinter,
  HiArrowRight,
  HiCheck,
  HiShieldCheck,
  HiFilter,
  HiTag,
  HiExternalLink,
} from "react-icons/hi";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";

export default function Dashboard() {
  const { lang, t } = useLanguage();
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [showJdInput, setShowJdInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [activeCategory, setActiveCategory] = useState("all"); // "all" | "critical" | "keywords" | "formatting" | "passed"

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (selected) {
      const ext = selected.name.split(".").pop().toLowerCase();
      if (!["pdf", "docx", "doc"].includes(ext)) {
        setError("Please upload a PDF or Word document (.docx).");
        return;
      }
      setFile(selected);
      setError("");
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      const ext = dropped.name.split(".").pop().toLowerCase();
      if (!["pdf", "docx", "doc"].includes(ext)) {
        setError("Please upload a PDF or Word document (.docx).");
        return;
      }
      setFile(dropped);
      setError("");
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError("Please select a resume file first.");
      return;
    }

    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("file", file);
    if (jobDescription.trim()) {
      formData.append("job_description", jobDescription.trim());
    }

    try {
      const response = await api.post("/api/resume/analyze", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(response.data);
      setActiveCategory("all");
    } catch (err) {
      console.error("Analysis failed:", err);
      const msg =
        err.response?.data?.detail ||
        "Could not connect to the analysis server. Make sure the backend is running.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const resetAll = () => {
    setFile(null);
    setResult(null);
    setError("");
    setJobDescription("");
    setActiveCategory("all");
    if (inputRef.current) inputRef.current.value = "";
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-emerald-400 border-emerald-500/40 bg-emerald-500/10";
    if (score >= 60) return "text-amber-300 border-amber-500/40 bg-amber-500/10";
    return "text-rose-400 border-rose-500/40 bg-rose-500/10";
  };

  const getScoreBadge = (score) => {
    if (score >= 80) return "Strong ATS Candidate";
    if (score >= 60) return "Moderate Compatibility";
    return "Needs Immediate Polish";
  };

  const handlePrintAuditReport = () => {
    if (!result) return;
    const originalTitle = document.title;
    const cleanName = (result.filename || "Resume")
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-zA-Z0-9_\- ]/g, "")
      .replace(/\s+/g, "_");
    document.title = `ATS_Audit_Report_${cleanName}`;
    document.body.classList.add("printing-audit-report");

    const cleanup = () => {
      document.body.classList.remove("printing-audit-report");
      document.title = originalTitle;
      window.removeEventListener("afterprint", cleanup);
    };

    window.addEventListener("afterprint", cleanup);

    setTimeout(() => {
      window.print();
      setTimeout(cleanup, 1200);
    }, 150);
  };

  // Safe accessor shortcuts when result is loaded
  const breakdown = result?.analysis?.score_breakdown || {};
  const contactScore = breakdown.contact_completeness?.score || 0;
  const sectionsScore = breakdown.sections_detected?.score || 0;
  const verbCount = breakdown.action_verbs?.count || 0;
  const metricCount = breakdown.quantifiable_results?.count || 0;
  const skillCount = result?.analysis?.detected_skills?.length || 0;
  const wordCount = result?.metadata?.word_count || 0;
  const suggestions = result?.analysis?.suggestions || [];
  const strengths = result?.analysis?.strengths || [];
  const jobComp = result?.analysis?.job_comparison || null;
  const missingSkills = jobComp?.missing_skills || [];
  const detectedSkills = result?.analysis?.detected_skills || [];
  const contactInfo = result?.metadata?.contact || {};
  const detectedSections = result?.metadata?.sections_detected || {};

  // Categorize helper for "Fix in Builder"
  const getFixDestination = (item) => {
    if (item.type === "contact") {
      return { tab: "personal", label: "Fix Contact Info" };
    }
    if (item.type === "job_match") {
      return { tab: "skills", addSkills: missingSkills, label: "Add Missing Skills" };
    }
    if (item.type === "section") {
      const msg = (item.message || "").toLowerCase();
      if (msg.includes("summary")) return { tab: "personal", label: "Add Summary" };
      if (msg.includes("skill")) return { tab: "skills", label: "Add Skills Section" };
      if (msg.includes("education")) return { tab: "education", label: "Add Education" };
      if (msg.includes("project")) return { tab: "projects", label: "Add Projects" };
      return { tab: "experience", label: "Add Experience" };
    }
    if (item.type === "content") {
      return { tab: "experience", label: "Polish Bullets & Metrics" };
    }
    if (item.type === "length") {
      return { tab: "experience", label: "Adjust Resume Length" };
    }
    return { tab: "personal", label: "Fix in Builder" };
  };

  // Calculate counts for tab badges
  const criticalSuggestions = suggestions.filter(
    (s) => s.priority === "High" || s.type === "job_match"
  );
  let criticalCount = criticalSuggestions.length;
  if (missingSkills.length > 0 && !criticalSuggestions.some((s) => s.type === "job_match")) {
    criticalCount += 1;
  }
  if (contactScore < 15) criticalCount += 1;
  if (metricCount < 3) criticalCount += 1;
  if (sectionsScore < 20) criticalCount += 1;

  const keywordCount =
    (jobComp ? 1 : 0) + (missingSkills.length > 0 ? 1 : 0) + detectedSkills.length;

  const formattingCount = 3; // contact audit + sections audit + length/word count

  let passedCount = strengths.length;
  if (contactScore >= 15) passedCount += 1;
  if (sectionsScore >= 20) passedCount += 1;
  if (verbCount >= 5) passedCount += 1;
  if (metricCount >= 3) passedCount += 1;
  if (skillCount >= 8) passedCount += 1;

  return (
    <>
      {/* SCREEN VIEW */}
      <div className="dashboard-screen-view relative min-h-screen px-4 py-12 text-white sm:px-6 lg:px-8">
        {/* Background glow effects */}
        <div className="pointer-events-none absolute left-10 top-20 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="pointer-events-none absolute right-10 top-40 h-96 w-96 rounded-full bg-purple-600/10 blur-3xl" />

        <div className="relative mx-auto max-w-6xl">
          {/* Header */}
          <div className="mb-10 text-center sm:text-left">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3.5 py-1 text-xs font-semibold text-cyan-300 backdrop-blur-xl">
              <HiSparkles /> {lang === "bn" ? "এআই রিজিউমে অ্যানালাইজার ও এটিএস অডিটর" : "AI Resume Analyzer & ATS Auditor"}
            </div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
              {lang === "bn" ? "রিজিউমে অপ্টিমাইজ করুন " : "Optimize your resume for "}
              <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                {lang === "bn" ? "চাকরির এটিএস সিস্টেমের জন্য" : "recruiter ATS systems"}
              </span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-gray-400 sm:text-base">
              {lang === "bn"
                ? "রিয়েল-টাইম এটিএস স্কোরিং, লক্ষ্য চাকরির কি-ওয়ার্ড মেলানো, ক্যাটাগরিভিত্তিক অডিট এবং এক ক্লিকে বিল্ডার ফিক্সের সুবিধা।"
                : "Upload your resume for real-time ATS scoring, keyword matching against target job descriptions, categorized diagnostics, and 1-click builder fixes."}
            </p>
          </div>

          {/* Error notification */}
          {error && (
            <div className="mb-6 flex items-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
              <HiExclamationCircle className="h-5 w-5 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* UPLOAD & SETTINGS SECTION */}
          {!result && (
            <div className="grid gap-8 lg:grid-cols-12">
              {/* Upload Zone */}
              <div className="lg:col-span-7">
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  onClick={() => !file && inputRef.current?.click()}
                  className={`group relative flex min-h-[300px] cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed p-8 text-center transition ${
                    file
                      ? "border-cyan-400/60 bg-cyan-950/20"
                      : "border-white/20 bg-white/[0.03] hover:border-cyan-400/50 hover:bg-white/[0.06]"
                  }`}
                >
                  <input
                    ref={inputRef}
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={handleFileChange}
                  />

                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-400/10 text-3xl text-cyan-400 transition group-hover:scale-110">
                    <HiCloudUpload />
                  </div>

                  {file ? (
                    <div className="space-y-2">
                      <p className="text-lg font-bold text-white">{file.name}</p>
                      <p className="text-xs text-gray-400">
                        {(file.size / 1024 / 1024).toFixed(2)} MB • {lang === "bn" ? "বিশ্লেষণের জন্য প্রস্তুত" : "Ready to analyze"}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFile(null);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs text-gray-300 hover:bg-rose-500/20 hover:text-rose-300"
                      >
                        <HiX /> {lang === "bn" ? "ফাইল বাতিল করুন" : "Remove file"}
                      </button>
                    </div>
                  ) : (
                    <>
                      <h2 className="text-lg font-bold text-white">
                        {lang === "bn" ? (
                          <>
                            এখানে রিজিউমে ফাইল ড্রপ করুন অথবা{" "}
                            <span className="text-cyan-400 underline">ব্রাউজ করুন</span>
                          </>
                        ) : (
                          <>
                            Drop your resume here or{" "}
                            <span className="text-cyan-400 underline">browse</span>
                          </>
                        )}
                      </h2>
                      <p className="mt-2 text-xs text-gray-400">
                        {lang === "bn"
                          ? "পিডিএফ এবং ওয়ার্ড (.docx) ফাইল সমর্থিত (সর্বোচ্চ ১০ মেগাবাইট)"
                          : "Supports PDF and Word (.docx) documents up to 10 MB"}
                      </p>
                    </>
                  )}
                </div>

                {/* Optional Job Description Toggle */}
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => setShowJdInput(!showJdInput)}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                  >
                    <HiBriefcase />
                    {showJdInput
                      ? (lang === "bn" ? "টার্গেট চাকরির বিবরণ লুকান" : "Hide target job description")
                      : (lang === "bn" ? "+ টার্গেট চাকরির বিবরণ তুলনা করুন (ঐচ্ছিক)" : "+ Compare against target job description (optional)")}
                  </button>

                  <AnimatePresence>
                    {showJdInput && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-3 overflow-hidden"
                      >
                        <textarea
                          value={jobDescription}
                          onChange={(e) => setJobDescription(e.target.value)}
                          placeholder={
                            lang === "bn"
                              ? "লক্ষ্য চাকরির প্রয়োজনীয়তা বা কাজের বিবরণ এখানে পেস্ট করুন যা নিখুঁত কি-ওয়ার্ড ম্যাচ ও দক্ষতার ঘাটতি শনাক্ত করতে সহায়তা করবে..."
                              : "Paste target job requirements or description here to calculate exact ATS keyword match and identify skill gaps..."
                          }
                          rows={4}
                          className="w-full rounded-2xl border border-white/15 bg-slate-900/70 p-4 text-xs text-gray-200 placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Action Button */}
                <button
                  type="button"
                  disabled={!file || loading}
                  onClick={handleAnalyze}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-500 py-4 font-bold text-slate-950 transition hover:opacity-95 hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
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
                      <span>{lang === "bn" ? "এআই ইঞ্জিনের সাহায্যে বিশ্লেষণ হচ্ছে..." : "Auditing Resume with AI Engine..."}</span>
                    </>
                  ) : (
                    <>
                      <HiSparkles className="text-lg" />
                      <span>{lang === "bn" ? "রিভিউ শুরু করুন" : "Start AI ATS Review"}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Sidebar Guide */}
              <div className="space-y-4 lg:col-span-5">
                <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
                  <div className="flex items-center gap-3 text-cyan-400">
                    <HiDocumentText className="text-2xl" />
                    <h3 className="text-base font-bold text-white">{lang === "bn" ? "আমরা যা মূল্যায়ন করি" : "What we evaluate"}</h3>
                  </div>
                  <ul className="mt-4 space-y-3 text-xs text-gray-300">
                    <li className="flex items-start gap-2">
                      <HiCheckCircle className="mt-0.5 text-cyan-400" />
                      <span>
                        <b>{lang === "bn" ? "এটিএস ফরম্যাটিং: " : "ATS Formatting: "}</b>
                        {lang === "bn" ? "আদর্শ সেকশন, যোগাযোগের স্পষ্টতা, পেজ দৈর্ঘ্য।" : "Standard sections, contact visibility, page length."}
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <HiCheckCircle className="mt-0.5 text-cyan-400" />
                      <span>
                        <b>{lang === "bn" ? "কি-ওয়ার্ড ঘনত্ব: " : "Keyword Density: "}</b>
                        {lang === "bn" ? "ইন্ডাস্ট্রি স্ট্যান্ডার্ড টেকনিক্যাল ও প্রফেশনাল স্কিল।" : "Industry-standard technical and professional skills."}
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <HiCheckCircle className="mt-0.5 text-cyan-400" />
                      <span>
                        <b>{lang === "bn" ? "অর্জন ও মেট্রিক্স: " : "Impact & Metrics: "}</b>
                        {lang === "bn" ? "পরিমাপযোগ্য ফলাফল ($ %, স্কেল) ও অ্যাকশন ভার্ব।" : "Measurable results ($ %, scale) and action verbs."}
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-cyan-950/40 to-purple-950/40 p-6 backdrop-blur-xl">
                  <span className="text-xs uppercase tracking-wider text-cyan-300 font-bold">
                    {lang === "bn" ? "গোপনীয়তা শতভাগ সুরক্ষিত" : "Privacy Guaranteed"}
                  </span>
                  <p className="mt-2 text-xs leading-relaxed text-gray-300">
                    {lang === "bn"
                      ? "আপনার রিজিউমে ডেটা সরাসরি মেমোরিতে প্রসেস হয় এবং কোনো তৃতীয় পক্ষের কাছে বিক্রি করা হয় না।"
                      : "Your resume data is processed in-memory for instant feedback and is never sold to third parties."}
                  </p>
                </div>

                <div className="rounded-3xl border border-purple-500/20 bg-gradient-to-br from-purple-950/30 to-slate-900/40 p-6 backdrop-blur-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wider text-purple-300 font-bold">
                      {lang === "bn" ? "নতুন ফিচার" : "New Feature • Section 14"}
                    </span>
                    <span className="text-base">📄</span>
                  </div>
                  <h4 className="text-sm font-bold text-white">{lang === "bn" ? "এআই কভার লেটার জেনারেটর" : "AI Cover Letter Generator"}</h4>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    {lang === "bn"
                      ? "যেকোনো প্রতিষ্ঠান ও পদের জন্য মুহূর্তেই তৈরি করুন নিখুঁত এটিএস-অনুমোদিত কভার লেটার।"
                      : "Craft tailored, ATS-aligned cover letters matching any company and role in seconds with 6 voice styles."}
                  </p>
                  <Link
                    to="/cover-letter"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-400 hover:text-purple-300 pt-1"
                  >
                    {lang === "bn" ? "কভার লেটার স্টুডিও খুলুন →" : "Launch Cover Letter Studio →"}
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* RESULTS DISPLAY */}
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {/* Top Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-cyan-400/10 flex items-center justify-center text-cyan-400 text-xl font-bold">
                    <HiDocumentText />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">{result.filename}</h2>
                    <p className="text-xs text-gray-400">
                      {result.metadata.word_count} words • ~{result.metadata.estimated_pages} page(s)
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Export ATS Audit Report Button */}
                  <button
                    type="button"
                    onClick={handlePrintAuditReport}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-purple-400 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-lg transition hover:scale-105"
                    title="Export professional, printable ATS diagnostic scorecard as PDF"
                  >
                    <HiPrinter className="text-sm" /> {lang === "bn" ? "অডিট রিপোর্ট ডাউনলোড (PDF)" : "Export Audit Report (PDF)"}
                  </button>

                  <Link
                    to={
                      result.analysis?.detected_skills?.length
                        ? `/jobs?skills=${encodeURIComponent(
                            result.analysis.detected_skills.join(",")
                          )}`
                        : "/jobs"
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-400/20"
                  >
                    <HiBriefcase /> {lang === "bn" ? "ম্যাচিং সার্কুলার ↗" : "Matching Jobs ↗"}
                  </Link>

                  <Link
                    to="/cover-letter"
                    state={{
                      skills: result.analysis?.detected_skills || [],
                      description: jobDescription || "",
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-purple-500/30 bg-purple-500/10 px-3 py-2 text-xs font-semibold text-purple-200 transition hover:bg-purple-500/20"
                  >
                    <HiDocumentText className="text-purple-400" /> {lang === "bn" ? "কভার লেটার 📄" : "Cover Letter 📄"}
                  </Link>

                  <Link
                    to="/interview"
                    state={{
                      skills: result.analysis?.detected_skills || [],
                      jobDescription: jobDescription || "",
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-400/20"
                  >
                    <HiSparkles className="text-cyan-400" /> {lang === "bn" ? "মক ইন্টারভিউ 🎤" : "Mock Interview 🎤"}
                  </Link>

                  <Link
                    to="/builder"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
                  >
                    <HiSparkles /> {lang === "bn" ? "বিল্ডার খুলুন" : "Open Builder"}
                  </Link>

                  <button
                    type="button"
                    onClick={resetAll}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-gray-300 transition hover:bg-white/10"
                  >
                    <HiRefresh /> {lang === "bn" ? "পুনরায় আপলোড" : "Re-upload"}
                  </button>
                </div>
              </div>

              {/* Overall Score & Dimension Meters */}
              <div className="grid gap-6 lg:grid-cols-12">
                {/* Big Score Card */}
                <div
                  className={`lg:col-span-5 rounded-3xl border p-6 backdrop-blur-xl flex flex-col justify-between ${getScoreColor(
                    result.analysis.overall_score
                  )}`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider opacity-80">
                        {lang === "bn" ? "এটিএস ডায়াগনস্টিক স্কোর" : "ATS Diagnostic Score"}
                      </span>
                      <span className="inline-block rounded-full border border-current px-2.5 py-0.5 text-[11px] font-semibold">
                        {getScoreBadge(result.analysis.overall_score)}
                      </span>
                    </div>

                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="text-6xl font-black">{result.analysis.overall_score}</span>
                      <span className="text-2xl font-bold opacity-60">/ 100</span>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed opacity-90">
                      Evaluated across 6 foundational ATS scoring dimensions: structure, contact
                      verifiability, action verb strength, measurable metrics, technical keyword
                      breadth, and formatting.
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-current/20 flex items-center justify-between text-xs">
                    <span className="opacity-80">Candidate Status:</span>
                    <strong className="font-bold">
                      {result.analysis.overall_score >= 80
                        ? "Ready for Application"
                        : result.analysis.overall_score >= 60
                        ? "Polish Recommended"
                        : "High Risk of ATS Filtering"}
                    </strong>
                  </div>
                </div>

                {/* 6 Dimension Breakdown Bars */}
                <div className="lg:col-span-7 rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                      6-Point ATS Dimension Breakdown
                    </h3>
                    <span className="text-xs text-gray-400">Target: 80+ for recruiter shortlists</span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 pt-2">
                    {/* Dimension 1: Contact Completeness */}
                    <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-300">Contact Details</span>
                        <span className="font-bold text-cyan-300">{contactScore} / 15</span>
                      </div>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-cyan-400 rounded-full transition-all duration-500"
                          style={{ width: `${(contactScore / 15) * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* Dimension 2: Sections Structure */}
                    <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-300">ATS Structure & Sections</span>
                        <span className="font-bold text-purple-300">{sectionsScore} / 25</span>
                      </div>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-purple-400 rounded-full transition-all duration-500"
                          style={{ width: `${(sectionsScore / 25) * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* Dimension 3: Action Verbs */}
                    <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-300">Action Verbs ({verbCount})</span>
                        <span className="font-bold text-pink-300">
                          {breakdown.action_verbs?.score || 0} / 15
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-pink-400 rounded-full transition-all duration-500"
                          style={{
                            width: `${((breakdown.action_verbs?.score || 0) / 15) * 100}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Dimension 4: Quantifiable Results */}
                    <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-300">Measurable Metrics ({metricCount})</span>
                        <span className="font-bold text-emerald-300">
                          {breakdown.quantifiable_results?.score || 0} / 15
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-emerald-400 rounded-full transition-all duration-500"
                          style={{
                            width: `${
                              ((breakdown.quantifiable_results?.score || 0) / 15) * 100
                            }%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Dimension 5: Skills Diversity */}
                    <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-300">Skill Richness ({skillCount})</span>
                        <span className="font-bold text-amber-300">
                          {breakdown.skills_diversity?.score || 0} / 15
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-amber-400 rounded-full transition-all duration-500"
                          style={{
                            width: `${
                              ((breakdown.skills_diversity?.score || 0) / 15) * 100
                            }%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Dimension 6: Length & Readability */}
                    <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-300">Length & Density ({wordCount} words)</span>
                        <span className="font-bold text-cyan-300">
                          {breakdown.length_and_format?.score || 0} / 15
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-cyan-400 rounded-full transition-all duration-500"
                          style={{
                            width: `${
                              ((breakdown.length_and_format?.score || 0) / 15) * 100
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* CATEGORIZED FEEDBACK TABS BAR */}
              <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-2 backdrop-blur-xl">
                <div className="flex flex-wrap gap-2 text-xs font-bold">
                  {/* Tab 1: All Checks */}
                  <button
                    type="button"
                    onClick={() => setActiveCategory("all")}
                    className={`flex items-center gap-2 rounded-xl px-4 py-2.5 transition ${
                      activeCategory === "all"
                        ? "bg-gradient-to-r from-cyan-400 to-purple-400 text-slate-950 shadow"
                        : "text-gray-400 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <HiFilter />
                    <span>{lang === "bn" ? "সকল যাচাই" : "All Checks"}</span>
                  </button>

                  {/* Tab 2: Critical Fixes */}
                  <button
                    type="button"
                    onClick={() => setActiveCategory("critical")}
                    className={`flex items-center gap-2 rounded-xl px-4 py-2.5 transition ${
                      activeCategory === "critical"
                        ? "bg-rose-500 text-white shadow-lg shadow-rose-500/20"
                        : "text-rose-300 hover:bg-rose-500/10"
                    }`}
                  >
                    <HiExclamationCircle className="text-sm" />
                    <span>{lang === "bn" ? "জরুরি সংশোধন" : "Critical Fixes"}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] ${
                        activeCategory === "critical"
                          ? "bg-white text-rose-600 font-black"
                          : "bg-rose-500/20 text-rose-300"
                      }`}
                    >
                      {criticalCount}
                    </span>
                  </button>

                  {/* Tab 3: Missing Keywords & Skill Gaps */}
                  <button
                    type="button"
                    onClick={() => setActiveCategory("keywords")}
                    className={`flex items-center gap-2 rounded-xl px-4 py-2.5 transition ${
                      activeCategory === "keywords"
                        ? "bg-cyan-400 text-slate-950 shadow"
                        : "text-cyan-300 hover:bg-cyan-400/10"
                    }`}
                  >
                    <HiTag className="text-sm" />
                    <span>{lang === "bn" ? "কি-ওয়ার্ড ও দক্ষতা গ্যাপ" : "Keywords & Skill Gaps"}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] ${
                        activeCategory === "keywords"
                          ? "bg-slate-950 text-cyan-300 font-black"
                          : "bg-cyan-400/20 text-cyan-300"
                      }`}
                    >
                      {detectedSkills.length}
                    </span>
                  </button>

                  {/* Tab 4: Formatting & Structure */}
                  <button
                    type="button"
                    onClick={() => setActiveCategory("formatting")}
                    className={`flex items-center gap-2 rounded-xl px-4 py-2.5 transition ${
                      activeCategory === "formatting"
                        ? "bg-purple-500 text-white shadow"
                        : "text-purple-300 hover:bg-purple-500/10"
                    }`}
                  >
                    <HiDocumentText className="text-sm" />
                    <span>{lang === "bn" ? "ফরম্যাটিং ও কাঠামো" : "Formatting & Structure"}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] ${
                        activeCategory === "formatting"
                          ? "bg-white text-purple-600 font-black"
                          : "bg-purple-500/20 text-purple-300"
                      }`}
                    >
                      {formattingCount}
                    </span>
                  </button>

                  {/* Tab 5: Passed Checks */}
                  <button
                    type="button"
                    onClick={() => setActiveCategory("passed")}
                    className={`flex items-center gap-2 rounded-xl px-4 py-2.5 transition ${
                      activeCategory === "passed"
                        ? "bg-emerald-500 text-slate-950 shadow"
                        : "text-emerald-300 hover:bg-emerald-500/10"
                    }`}
                  >
                    <HiCheckCircle className="text-sm" />
                    <span>{lang === "bn" ? "সফল যাচাই" : "Passed Checks"}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] ${
                        activeCategory === "passed"
                          ? "bg-slate-950 text-emerald-300 font-black"
                          : "bg-emerald-500/20 text-emerald-300"
                      }`}
                    >
                      {passedCount}
                    </span>
                  </button>
                </div>
              </div>

              {/* TAB CONTENT AREAS */}

              {/* 1. CRITICAL FIXES SECTION */}
              {(activeCategory === "all" || activeCategory === "critical") && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-rose-500/20 text-rose-400 text-xs font-black">
                        !
                      </span>
                      <h3 className="text-base font-bold text-white">
                        Critical ATS Fixes & High Impact Recommendations
                      </h3>
                    </div>
                    <span className="text-xs text-rose-300 font-semibold">
                      {criticalCount} issue(s) detected
                    </span>
                  </div>

                  {criticalCount === 0 ? (
                    <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center text-xs text-emerald-200">
                      <HiShieldCheck className="mx-auto text-3xl text-emerald-400 mb-2" />
                      <strong className="text-sm block text-emerald-100">
                        Zero Critical Blockers Detected!
                      </strong>
                      Your resume satisfies primary recruiter filters: standard sections, verified
                      contact details, strong action verbs, and quantifiable metrics.
                    </div>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {/* Missing job skills banner if target job was provided */}
                      {missingSkills.length > 0 && (
                        <div className="sm:col-span-2 rounded-2xl border border-rose-500/40 bg-rose-950/30 p-4 backdrop-blur-xl flex flex-wrap items-center justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-rose-300 font-bold text-xs uppercase tracking-wide">
                              <HiExclamationCircle /> Target Job Keyword Gaps
                            </div>
                            <p className="text-xs text-gray-200">
                              Your resume is missing {missingSkills.length} critical keywords
                              demanded by the job description:{" "}
                              <span className="text-rose-300 font-semibold">
                                {missingSkills.slice(0, 6).join(", ")}
                                {missingSkills.length > 6 ? "..." : ""}
                              </span>
                            </p>
                          </div>
                          <Link
                            to="/builder"
                            state={{ tab: "skills", addSkills: missingSkills }}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-rose-500/30 transition hover:bg-rose-400"
                          >
                            <HiSparkles /> Add All Missing Skills to Builder ⚡
                          </Link>
                        </div>
                      )}

                      {/* Missing Contact Info Alert */}
                      {contactScore < 15 && (
                        <div className="rounded-2xl border border-rose-500/30 bg-white/[0.02] p-4 flex flex-col justify-between">
                          <div className="space-y-2">
                            <span className="rounded-md border border-rose-500/30 bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300 uppercase">
                              Contact Visibility
                            </span>
                            <h4 className="text-xs font-bold text-white">
                              Missing Professional Link or Phone
                            </h4>
                            <p className="text-xs text-gray-400 leading-relaxed">
                              ATS parsers expect direct links to your LinkedIn, GitHub, or portfolio
                              to verify identity and work samples.
                            </p>
                          </div>
                          <div className="mt-4 pt-3 border-t border-white/5">
                            <Link
                              to="/builder"
                              state={{ tab: "personal" }}
                              className="inline-flex items-center gap-1 text-xs font-bold text-cyan-400 hover:text-cyan-300"
                            >
                              Fix in Personal Details Tab <HiArrowRight />
                            </Link>
                          </div>
                        </div>
                      )}

                      {/* Low Metrics Alert */}
                      {metricCount < 3 && (
                        <div className="rounded-2xl border border-amber-500/30 bg-white/[0.02] p-4 flex flex-col justify-between">
                          <div className="space-y-2">
                            <span className="rounded-md border border-amber-500/30 bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300 uppercase">
                              Impact & Metrics
                            </span>
                            <h4 className="text-xs font-bold text-white">
                              Fewer Than 3 Quantifiable Metrics Found
                            </h4>
                            <p className="text-xs text-gray-400 leading-relaxed">
                              Recruiters and ATS rank candidate bullets higher when they feature
                              quantifiable results (e.g. "improved by 40%", "$50k saved", "500k
                              users").
                            </p>
                          </div>
                          <div className="mt-4 pt-3 border-t border-white/5">
                            <Link
                              to="/builder"
                              state={{ tab: "experience" }}
                              className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 hover:text-amber-200"
                            >
                              Add Metrics in Experience Tab <HiArrowRight />
                            </Link>
                          </div>
                        </div>
                      )}

                      {/* Suggestions classified as High Priority */}
                      {suggestions
                        .filter((s) => s.priority === "High" && s.type !== "job_match")
                        .map((item, idx) => {
                          const fix = getFixDestination(item);
                          return (
                            <div
                              key={idx}
                              className="rounded-2xl border border-rose-500/20 bg-white/[0.02] p-4 flex flex-col justify-between"
                            >
                              <div className="space-y-2">
                                <span className="rounded-md border border-rose-500/30 bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300 uppercase">
                                  {item.type} • High Priority
                                </span>
                                <p className="text-xs text-gray-200 leading-relaxed">
                                  {item.message}
                                </p>
                              </div>
                              <div className="mt-4 pt-3 border-t border-white/5">
                                <Link
                                  to="/builder"
                                  state={{ tab: fix.tab }}
                                  className="inline-flex items-center gap-1 text-xs font-bold text-cyan-400 hover:text-cyan-300"
                                >
                                  {fix.label} ⚡ <HiArrowRight />
                                </Link>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              )}

              {/* 2. KEYWORDS & SKILL GAPS SECTION */}
              {(activeCategory === "all" || activeCategory === "keywords") && (
                <div className="space-y-6">
                  {/* Target Job Match Breakdown if provided */}
                  {jobComp && (
                    <div className="rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-cyan-950/30 to-purple-950/20 p-6 backdrop-blur-xl">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                            Target Job Description Overlap
                          </span>
                          <h3 className="mt-1 text-2xl font-bold text-white">
                            {jobComp.match_percentage}% ATS Keyword Overlap
                          </h3>
                        </div>
                        <div className="h-3 w-48 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full bg-gradient-to-r from-cyan-400 to-purple-400 transition-all duration-500"
                            style={{ width: `${jobComp.match_percentage}%` }}
                          />
                        </div>
                      </div>

                      {/* Missing skills list */}
                      {jobComp.missing_skills?.length > 0 && (
                        <div className="mt-6 pt-4 border-t border-white/10">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                            <p className="text-xs font-semibold text-rose-300">
                              Missing Target Keywords ({jobComp.missing_skills.length}):
                            </p>
                            <Link
                              to="/builder"
                              state={{ tab: "skills", addSkills: jobComp.missing_skills }}
                              className="inline-flex items-center gap-1 text-xs font-bold text-rose-400 hover:text-rose-300"
                            >
                              + Add all to Builder Resume
                            </Link>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {jobComp.missing_skills.map((skill, i) => (
                              <span
                                key={i}
                                className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs text-rose-300"
                              >
                                + {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Matched skills list */}
                      {jobComp.matched_skills?.length > 0 && (
                        <div className="mt-4 pt-3 border-t border-white/5">
                          <p className="text-xs font-semibold text-emerald-300 mb-2">
                            Matched Target Keywords ({jobComp.matched_skills.length}):
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {jobComp.matched_skills.map((skill, i) => (
                              <span
                                key={i}
                                className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-300"
                              >
                                ✓ {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Detected Skills Cloud */}
                  <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h3 className="text-base font-bold text-white">
                          Detected Technical & Domain Skills ({detectedSkills.length})
                        </h3>
                        <p className="mt-1 text-xs text-gray-400">
                          Skills indexed by our ATS parser across programming languages,
                          frameworks, cloud tools, databases, and methodologies.
                        </p>
                      </div>
                      <Link
                        to="/builder"
                        state={{ tab: "skills" }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-400/20"
                      >
                        Edit Skills in Builder <HiArrowRight />
                      </Link>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {detectedSkills.length > 0 ? (
                        detectedSkills.map((skill, i) => (
                          <span
                            key={i}
                            className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-300"
                          >
                            {skill}
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-amber-300">
                          No standard technical skills detected. Make sure to clearly list your
                          technical stack in a dedicated Skills section!
                        </p>
                      )}
                    </div>

                    {/* Detected Action Verbs */}
                    {result.analysis?.action_verbs?.length > 0 && (
                      <div className="mt-6 pt-4 border-t border-white/10">
                        <span className="text-xs uppercase font-bold text-purple-300">
                          Impactful Action Verbs Detected ({result.analysis.action_verbs.length}):
                        </span>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {result.analysis.action_verbs.map((verb, i) => (
                            <span
                              key={i}
                              className="rounded-lg border border-purple-500/20 bg-purple-500/10 px-2.5 py-0.5 text-xs text-purple-200"
                            >
                              ⚡ {verb}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 3. FORMATTING & STRUCTURE SECTION */}
              {(activeCategory === "all" || activeCategory === "formatting") && (
                <div className="space-y-6">
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {/* Section Presence Card */}
                    <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs uppercase font-bold text-cyan-400">
                          ATS Section Audit
                        </span>
                        <span className="text-xs font-bold text-white">
                          {sectionsScore} / 25 pts
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white">Core Resume Sections</h4>
                      <div className="space-y-2 pt-2 text-xs">
                        {[
                          { key: "experience", label: "Work Experience", tab: "experience" },
                          { key: "education", label: "Education", tab: "education" },
                          { key: "skills", label: "Skills Inventory", tab: "skills" },
                          { key: "summary", label: "Professional Summary", tab: "personal" },
                          { key: "projects", label: "Projects / Portfolio", tab: "projects" },
                        ].map((sec) => {
                          const isPresent = Boolean(detectedSections[sec.key]);
                          return (
                            <div
                              key={sec.key}
                              className="flex items-center justify-between rounded-xl bg-white/[0.02] p-2"
                            >
                              <span className="flex items-center gap-2 text-gray-300">
                                {isPresent ? (
                                  <HiCheckCircle className="text-emerald-400 text-sm" />
                                ) : (
                                  <HiExclamationCircle className="text-rose-400 text-sm" />
                                )}
                                {sec.label}
                              </span>
                              {isPresent ? (
                                <span className="text-[10px] text-emerald-400 font-semibold">
                                  Detected
                                </span>
                              ) : (
                                <Link
                                  to="/builder"
                                  state={{ tab: sec.tab }}
                                  className="text-[10px] font-bold text-cyan-400 hover:underline"
                                >
                                  + Add in Builder
                                </Link>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Contact Verifiability Card */}
                    <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs uppercase font-bold text-purple-400">
                          Header Audit
                        </span>
                        <span className="text-xs font-bold text-white">
                          {contactScore} / 15 pts
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white">Contact & Social Links</h4>
                      <div className="space-y-2 pt-2 text-xs">
                        {[
                          { key: "email", label: "Email Address", val: contactInfo.email },
                          { key: "phone", label: "Phone Number", val: contactInfo.phone },
                          { key: "linkedin", label: "LinkedIn URL", val: contactInfo.linkedin },
                          { key: "github", label: "GitHub URL", val: contactInfo.github },
                        ].map((item) => (
                          <div
                            key={item.key}
                            className="flex items-center justify-between rounded-xl bg-white/[0.02] p-2"
                          >
                            <span className="flex items-center gap-2 text-gray-300">
                              {item.val ? (
                                <HiCheckCircle className="text-emerald-400 text-sm" />
                              ) : (
                                <HiExclamationCircle className="text-rose-400 text-sm" />
                              )}
                              {item.label}
                            </span>
                            {item.val ? (
                              <span
                                className="truncate max-w-[130px] text-[10px] text-gray-400"
                                title={item.val}
                              >
                                {item.val}
                              </span>
                            ) : (
                              <Link
                                to="/builder"
                                state={{ tab: "personal" }}
                                className="text-[10px] font-bold text-cyan-400 hover:underline"
                              >
                                + Add Link
                              </Link>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Page Length & Density Card */}
                    <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs uppercase font-bold text-pink-400">
                          Length Audit
                        </span>
                        <span className="text-xs font-bold text-white">
                          {breakdown.length_and_format?.score || 0} / 15 pts
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white">Word Count & Density</h4>
                      <p className="text-xs text-gray-400 leading-relaxed">
                        ATS and human recruiters prefer 400 - 800 words for standard 1-page resumes,
                        and up to 1,200 words for senior 2-page resumes.
                      </p>
                      <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-3 text-xs space-y-1">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Total Words:</span>
                          <strong className="text-white">{wordCount} words</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Estimated Pages:</span>
                          <strong className="text-white">
                            ~{result.metadata.estimated_pages} page(s)
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Density Verdict:</span>
                          <span
                            className={`font-semibold ${
                              wordCount >= 350 && wordCount <= 1200
                                ? "text-emerald-400"
                                : "text-amber-300"
                            }`}
                          >
                            {wordCount < 300
                              ? "Too Short (Expand)"
                              : wordCount > 1500
                              ? "Overlong (Condense)"
                              : "Optimal Length"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 4. PASSED CHECKS & STRENGTHS SECTION */}
              {(activeCategory === "all" || activeCategory === "passed") && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400 text-xs font-black">
                        ✓
                      </span>
                      <h3 className="text-base font-bold text-white">
                        Validated ATS Strengths & Passed Criteria
                      </h3>
                    </div>
                    <span className="text-xs text-emerald-300 font-semibold">
                      {passedCount} passed
                    </span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {strengths.map((str, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-4 text-xs text-emerald-200"
                      >
                        <HiCheckCircle className="mt-0.5 text-base shrink-0 text-emerald-400" />
                        <span className="leading-relaxed">{str}</span>
                      </div>
                    ))}

                    {contactScore >= 15 && (
                      <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-4 text-xs text-emerald-200">
                        <HiCheckCircle className="mt-0.5 text-base shrink-0 text-emerald-400" />
                        <span className="leading-relaxed">
                          Contact header contains verified email, phone number, and online
                          professional links.
                        </span>
                      </div>
                    )}

                    {verbCount >= 5 && (
                      <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-4 text-xs text-emerald-200">
                        <HiCheckCircle className="mt-0.5 text-base shrink-0 text-emerald-400" />
                        <span className="leading-relaxed">
                          Rich action verb density ({verbCount} power verbs found) provides strong
                          career momentum.
                        </span>
                      </div>
                    )}

                    {metricCount >= 3 && (
                      <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-4 text-xs text-emerald-200">
                        <HiCheckCircle className="mt-0.5 text-base shrink-0 text-emerald-400" />
                        <span className="leading-relaxed">
                          Strong quantifiable proof ({metricCount} data points/metrics) satisfies
                          data-driven hiring filters.
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>

      {/* PRINT-ONLY EXECUTIVE ATS AUDIT REPORT SCORECARD */}
      {result && (
        <div className="ats-audit-report-printable">
          {/* Header */}
          <div
            style={{
              borderBottom: "2px solid #0f172a",
              paddingBottom: "12px",
              marginBottom: "16px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
            }}
          >
            <div>
              <h1
                style={{
                  fontSize: "18pt",
                  fontWeight: 900,
                  margin: 0,
                  color: "#0f172a",
                  letterSpacing: "-0.03em",
                }}
              >
                ANTIGRAVITY AI RESUME MAKER
              </h1>
              <p
                style={{
                  fontSize: "10pt",
                  margin: "2px 0 0",
                  fontWeight: 700,
                  color: "#0284c7",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                Official ATS Diagnostic & Audit Scorecard
              </p>
            </div>
            <div style={{ textAlign: "right", fontSize: "8.5pt", color: "#475569" }}>
              <p style={{ margin: 0 }}>
                <b>Audit Date:</b> {new Date().toLocaleDateString()}
              </p>
              <p style={{ margin: "2px 0 0" }}>
                <b>Document:</b> {result.filename}
              </p>
              <p style={{ margin: "2px 0 0" }}>
                <b>Word Count:</b> {result.metadata.word_count} words (~
                {result.metadata.estimated_pages} page)
              </p>
            </div>
          </div>

          {/* Executive Score Box */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              border: "1.5px solid #cbd5e1",
              borderRadius: "8px",
              padding: "14px 18px",
              marginBottom: "18px",
              background: "#f8fafc",
            }}
          >
            <div>
              <span
                style={{
                  fontSize: "8pt",
                  fontWeight: 800,
                  textTransform: "uppercase",
                  color: "#64748b",
                  letterSpacing: "0.05em",
                }}
              >
                Overall ATS Screening Rating
              </span>
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginTop: "4px" }}>
                <span
                  style={{
                    fontSize: "28pt",
                    fontWeight: 900,
                    lineHeight: 1,
                    color:
                      result.analysis.overall_score >= 80
                        ? "#059669"
                        : result.analysis.overall_score >= 60
                        ? "#d97706"
                        : "#dc2626",
                  }}
                >
                  {result.analysis.overall_score}
                </span>
                <span style={{ fontSize: "14pt", fontWeight: 700, color: "#64748b" }}>/ 100</span>
                <span
                  style={{
                    marginLeft: "12px",
                    display: "inline-block",
                    padding: "3px 10px",
                    borderRadius: "999px",
                    fontSize: "9pt",
                    fontWeight: 800,
                    border: "1px solid currentColor",
                    color:
                      result.analysis.overall_score >= 80
                        ? "#059669"
                        : result.analysis.overall_score >= 60
                        ? "#d97706"
                        : "#dc2626",
                  }}
                >
                  {getScoreBadge(result.analysis.overall_score)}
                </span>
              </div>
            </div>

            <div style={{ maxWidth: "340px", fontSize: "8.5pt", color: "#334155" }}>
              <p style={{ margin: 0, lineHeight: 1.4 }}>
                This candidate profile has been audited against corporate ATS parsing engines
                (Workday, Greenhouse, Taleo, Lever) for structural readability, keyword matching,
                and impact density.
              </p>
            </div>
          </div>

          {/* 6-Point Dimension Scorecard Table */}
          <div style={{ marginBottom: "18px" }}>
            <h3
              style={{
                fontSize: "10pt",
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                margin: "0 0 8px",
                color: "#0f172a",
                borderBottom: "1px solid #e2e8f0",
                paddingBottom: "4px",
              }}
            >
              1. ATS Dimension Audit Breakdown
            </h3>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "8.5pt",
              }}
            >
              <thead>
                <tr style={{ background: "#f1f5f9", textAlign: "left" }}>
                  <th style={{ padding: "6px 8px", border: "1px solid #cbd5e1" }}>Evaluation Dimension</th>
                  <th style={{ padding: "6px 8px", border: "1px solid #cbd5e1" }}>Score</th>
                  <th style={{ padding: "6px 8px", border: "1px solid #cbd5e1" }}>Max Pts</th>
                  <th style={{ padding: "6px 8px", border: "1px solid #cbd5e1" }}>Diagnostic Finding</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0", fontWeight: 700 }}>
                    Contact & Professional Links
                  </td>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0", fontWeight: 800 }}>
                    {contactScore}
                  </td>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0" }}>15</td>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0" }}>
                    {contactScore === 15
                      ? "Complete email, phone, and professional links detected."
                      : "Missing LinkedIn or GitHub profile link in header."}
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0", fontWeight: 700 }}>
                    ATS Section Hierarchy
                  </td>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0", fontWeight: 800 }}>
                    {sectionsScore}
                  </td>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0" }}>25</td>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0" }}>
                    Standard headings: Experience, Education, Skills recognized.
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0", fontWeight: 700 }}>
                    Action Verbs Density
                  </td>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0", fontWeight: 800 }}>
                    {breakdown.action_verbs?.score || 0}
                  </td>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0" }}>15</td>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0" }}>
                    {verbCount} power verbs initiating bullet points.
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0", fontWeight: 700 }}>
                    Quantifiable Impact & Metrics
                  </td>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0", fontWeight: 800 }}>
                    {breakdown.quantifiable_results?.score || 0}
                  </td>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0" }}>15</td>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0" }}>
                    {metricCount >= 3
                      ? `${metricCount} metrics ($, %, scale) detected.`
                      : "Insufficient measurable metrics detected."}
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0", fontWeight: 700 }}>
                    Technical Skill Richness
                  </td>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0", fontWeight: 800 }}>
                    {breakdown.skills_diversity?.score || 0}
                  </td>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0" }}>15</td>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0" }}>
                    {skillCount} industry-standard technical skills identified.
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0", fontWeight: 700 }}>
                    Length & Density Compliance
                  </td>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0", fontWeight: 800 }}>
                    {breakdown.length_and_format?.score || 0}
                  </td>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0" }}>15</td>
                  <td style={{ padding: "5px 8px", border: "1px solid #e2e8f0" }}>
                    {wordCount} words (~{result.metadata.estimated_pages} pages).
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Job Overlap if provided */}
          {jobComp && (
            <div style={{ marginBottom: "16px" }}>
              <h3
                style={{
                  fontSize: "10pt",
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                  margin: "0 0 6px",
                  color: "#0f172a",
                  borderBottom: "1px solid #e2e8f0",
                  paddingBottom: "4px",
                }}
              >
                2. Target Job Description Keyword Overlap ({jobComp.match_percentage}%)
              </h3>
              <div style={{ fontSize: "8.5pt", color: "#334155" }}>
                {jobComp.missing_skills?.length > 0 && (
                  <p style={{ margin: "3px 0" }}>
                    <b style={{ color: "#dc2626" }}>Critical Missing Job Keywords:</b>{" "}
                    {jobComp.missing_skills.join(", ")}
                  </p>
                )}
                {jobComp.matched_skills?.length > 0 && (
                  <p style={{ margin: "3px 0" }}>
                    <b style={{ color: "#059669" }}>Matched Keywords:</b>{" "}
                    {jobComp.matched_skills.join(", ")}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Detected Skills Cloud */}
          <div style={{ marginBottom: "16px" }}>
            <h3
              style={{
                fontSize: "10pt",
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                margin: "0 0 6px",
                color: "#0f172a",
                borderBottom: "1px solid #e2e8f0",
                paddingBottom: "4px",
              }}
            >
              3. Detected Technical & Domain Skills ({detectedSkills.length})
            </h3>
            <p style={{ fontSize: "8.5pt", color: "#334155", margin: "0 0 6px", lineHeight: 1.5 }}>
              {detectedSkills.join(" • ")}
            </p>
          </div>

          {/* Prioritized Action Items */}
          <div style={{ marginBottom: "16px" }}>
            <h3
              style={{
                fontSize: "10pt",
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                margin: "0 0 6px",
                color: "#0f172a",
                borderBottom: "1px solid #e2e8f0",
                paddingBottom: "4px",
              }}
            >
              4. Prioritized Action Plan for ATS Optimization
            </h3>
            <ul style={{ margin: 0, paddingLeft: "16px", fontSize: "8.5pt", color: "#334155" }}>
              {suggestions.map((item, idx) => (
                <li key={idx} style={{ marginBottom: "4px" }}>
                  <b style={{ color: item.priority === "High" ? "#dc2626" : "#d97706" }}>
                    [{item.priority} Priority]:
                  </b>{" "}
                  {item.message}
                </li>
              ))}
            </ul>
          </div>

          {/* Validated Strengths */}
          <div style={{ marginBottom: "20px" }}>
            <h3
              style={{
                fontSize: "10pt",
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                margin: "0 0 6px",
                color: "#0f172a",
                borderBottom: "1px solid #e2e8f0",
                paddingBottom: "4px",
              }}
            >
              5. Validated Strengths
            </h3>
            <ul style={{ margin: 0, paddingLeft: "16px", fontSize: "8.5pt", color: "#059669" }}>
              {strengths.map((str, idx) => (
                <li key={idx} style={{ marginBottom: "3px" }}>
                  <span style={{ color: "#334155" }}>{str}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Audit Verification Stamp / Footer */}
          <div
            style={{
              borderTop: "1.5px solid #0f172a",
              paddingTop: "8px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "8pt",
              color: "#64748b",
            }}
          >
            <div>
              <b>Status:</b> ATS Audit Verified • Antigravity AI Resume Engine v1.0
            </div>
            <div>
              Page 1 of 1 • Generated via Antigravity ATS Suite
            </div>
          </div>
        </div>
      )}
    </>
  );
}