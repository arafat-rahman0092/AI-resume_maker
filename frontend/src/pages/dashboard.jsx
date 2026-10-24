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
} from "react-icons/hi";
import api from "../services/api";

export default function Dashboard() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [showJdInput, setShowJdInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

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

  return (
    <div className="relative min-h-screen px-4 py-12 text-white sm:px-6 lg:px-8">
      {/* Background glow effects */}
      <div className="pointer-events-none absolute left-10 top-20 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="pointer-events-none absolute right-10 top-40 h-96 w-96 rounded-full bg-purple-600/10 blur-3xl" />

      <div className="relative mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-10 text-center sm:text-left">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3.5 py-1 text-xs font-semibold text-cyan-300 backdrop-blur-xl">
            <HiSparkles /> AI Resume Analyzer
          </div>
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
            Optimize your resume for{" "}
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              recruiter ATS systems
            </span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-gray-400 sm:text-base">
            Upload your resume to get instant ATS scoring, identified skills, and prioritized suggestions.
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
                      {(file.size / 1024 / 1024).toFixed(2)} MB • Ready to analyze
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs text-gray-300 hover:bg-rose-500/20 hover:text-rose-300"
                    >
                      <HiX /> Remove file
                    </button>
                  </div>
                ) : (
                  <>
                    <h2 className="text-lg font-bold text-white">
                      Drop your resume here or <span className="text-cyan-400 underline">browse</span>
                    </h2>
                    <p className="mt-2 text-xs text-gray-400">
                      Supports PDF and Word (.docx) documents up to 10 MB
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
                  {showJdInput ? "Hide target job description" : "+ Compare against target job description (optional)"}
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
                        placeholder="Paste the target job description or requirements here to check keyword match..."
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
                    <span>Analyzing Resume with AI...</span>
                  </>
                ) : (
                  <>
                    <HiSparkles className="text-lg" />
                    <span>Start AI ATS Review</span>
                  </>
                )}
              </button>
            </div>

            {/* Sidebar Guide */}
            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
                <div className="flex items-center gap-3 text-cyan-400">
                  <HiDocumentText className="text-2xl" />
                  <h3 className="text-base font-bold text-white">What we evaluate</h3>
                </div>
                <ul className="mt-4 space-y-3 text-xs text-gray-300">
                  <li className="flex items-start gap-2">
                    <HiCheckCircle className="mt-0.5 text-cyan-400" />
                    <span><b>ATS Formatting:</b> Standard sections, clean fonts, contact information.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <HiCheckCircle className="mt-0.5 text-cyan-400" />
                    <span><b>Keyword Density:</b> Industry-standard technical and professional skills.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <HiCheckCircle className="mt-0.5 text-cyan-400" />
                    <span><b>Impact & Metrics:</b> Action verbs and measurable numbers that convince hiring managers.</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-cyan-950/40 to-purple-950/40 p-6 backdrop-blur-xl">
                <span className="text-xs uppercase tracking-wider text-cyan-300 font-bold">Privacy Guaranteed</span>
                <p className="mt-2 text-xs leading-relaxed text-gray-300">
                  Your resume data is processed in-memory for instant feedback and is never sold to third parties.
                </p>
              </div>

              <div className="rounded-3xl border border-purple-500/20 bg-gradient-to-br from-purple-950/30 to-slate-900/40 p-6 backdrop-blur-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-purple-300 font-bold">New Feature • Section 14</span>
                  <span className="text-base">📄</span>
                </div>
                <h4 className="text-sm font-bold text-white">AI Cover Letter Generator</h4>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Craft tailored, ATS-aligned cover letters matching any company and role in seconds with 6 voice styles.
                </p>
                <Link
                  to="/cover-letter"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-400 hover:text-purple-300 pt-1"
                >
                  Launch Cover Letter Studio →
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
                <HiDocumentText className="text-2xl text-cyan-400" />
                <div>
                  <h2 className="text-sm font-bold text-white">{result.filename}</h2>
                  <p className="text-xs text-gray-400">
                    {result.metadata.word_count} words • ~{result.metadata.estimated_pages} page(s)
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={
                    result.analysis?.detected_skills?.length
                      ? `/jobs?skills=${encodeURIComponent(result.analysis.detected_skills.join(","))}`
                      : "/jobs"
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-cyan-300"
                >
                  <HiBriefcase /> Find Matching Jobs ↗
                </Link>
                <Link
                  to="/cover-letter"
                  state={{
                    skills: result.analysis?.detected_skills || [],
                    description: jobDescription || "",
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-purple-500/30 bg-purple-500/10 px-3.5 py-2 text-xs font-semibold text-purple-200 transition hover:bg-purple-500/20"
                >
                  <HiDocumentText className="text-purple-400" /> Write Cover Letter 📄
                </Link>
                <Link
                  to="/builder"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
                >
                  <HiSparkles /> Open in Resume Builder
                </Link>
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-gray-300 transition hover:bg-white/10"
                >
                  <HiRefresh /> Re-upload
                </button>
              </div>
            </div>

            {/* Score Overview Cards */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {/* Overall Score */}
              <div className={`col-span-1 sm:col-span-2 rounded-3xl border p-6 backdrop-blur-xl ${getScoreColor(result.analysis.overall_score)}`}>
                <span className="text-xs font-bold uppercase tracking-wider opacity-80">
                  ATS Readiness Score
                </span>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-5xl font-black">{result.analysis.overall_score}</span>
                  <span className="text-xl font-bold opacity-70">/ 100</span>
                </div>
                <div className="mt-3 inline-block rounded-full border border-current px-3 py-1 text-xs font-semibold">
                  {getScoreBadge(result.analysis.overall_score)}
                </div>
                <p className="mt-4 text-xs opacity-90 leading-relaxed">
                  Based on structure, contact visibility, action verb usage, and skill richness.
                </p>
              </div>

              {/* Action Verbs */}
              <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
                <div className="flex items-center gap-2 text-purple-400">
                  <HiLightningBolt className="text-xl" />
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-300">Action Verbs</span>
                </div>
                <p className="mt-3 text-3xl font-black text-white">
                  {result.analysis.score_breakdown.action_verbs.count}
                </p>
                <p className="mt-2 text-xs text-gray-400">
                  Strong verbs powering your experience bullets.
                </p>
              </div>

              {/* Quantifiable Results */}
              <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
                <div className="flex items-center gap-2 text-pink-400">
                  <HiTrendingUp className="text-xl" />
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-300">Metrics & Impact</span>
                </div>
                <p className="mt-3 text-3xl font-black text-white">
                  {result.analysis.score_breakdown.quantifiable_results.count}
                </p>
                <p className="mt-2 text-xs text-gray-400">
                  Measurable metrics (%, $, scale) detected.
                </p>
              </div>
            </div>

            {/* Target Job Match (if provided) */}
            {result.analysis.job_comparison && (
              <div className="rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-cyan-950/30 to-purple-950/20 p-6 backdrop-blur-xl">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                      Target Job Match
                    </span>
                    <h3 className="mt-1 text-2xl font-bold text-white">
                      {result.analysis.job_comparison.match_percentage}% Keyword Overlap
                    </h3>
                  </div>
                  <div className="h-3 w-48 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-400 to-purple-400"
                      style={{ width: `${result.analysis.job_comparison.match_percentage}%` }}
                    />
                  </div>
                </div>

                {result.analysis.job_comparison.missing_skills.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-semibold text-rose-300">
                      Missing keywords from job description:
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {result.analysis.job_comparison.missing_skills.map((skill, i) => (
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
              </div>
            )}

            {/* Identified Skills Cloud */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
              <h3 className="text-base font-bold text-white">
                Detected Skills ({result.analysis.detected_skills.length})
              </h3>
              <p className="mt-1 text-xs text-gray-400">
                Skills identified by our parser across languages, frameworks, databases, and methodologies.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {result.analysis.detected_skills.length > 0 ? (
                  result.analysis.detected_skills.map((skill, i) => (
                    <span
                      key={i}
                      className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-300"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-amber-300">
                    No standard tech skills detected. Make sure to clearly list your technical stack in a Skills section!
                  </p>
                )}
              </div>
            </div>

            {/* Suggestions & Action Plan */}
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Recommendations */}
              <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
                <h3 className="text-base font-bold text-white">Recommended Improvements</h3>
                <p className="mt-1 text-xs text-gray-400">
                  Prioritized fixes to pass automated recruiter screening filters.
                </p>
                <div className="mt-4 space-y-3">
                  {result.analysis.suggestions.map((item, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 rounded-2xl border border-white/5 bg-white/[0.02] p-3 text-xs"
                    >
                      <span
                        className={`mt-0.5 shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                          item.priority === "High"
                            ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                            : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        }`}
                      >
                        {item.priority}
                      </span>
                      <p className="text-gray-300 leading-relaxed">{item.message}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Strengths */}
              <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
                <h3 className="text-base font-bold text-white">Current Strengths</h3>
                <p className="mt-1 text-xs text-gray-400">
                  Things your resume already does well.
                </p>
                <div className="mt-4 space-y-3">
                  {result.analysis.strengths.length > 0 ? (
                    result.analysis.strengths.map((str, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.05] p-3 text-xs text-emerald-300"
                      >
                        <HiCheckCircle className="mt-0.5 text-base shrink-0 text-emerald-400" />
                        <span className="leading-relaxed">{str}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-gray-400">
                      Upload a detailed resume with standard sections to see identified strengths.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
