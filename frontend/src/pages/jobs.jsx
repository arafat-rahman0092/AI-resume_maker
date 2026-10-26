import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import {
  HiBriefcase,
  HiLocationMarker,
  HiGlobeAlt,
  HiCurrencyDollar,
  HiSparkles,
  HiSearch,
  HiCheckCircle,
  HiXCircle,
  HiExternalLink,
  HiFilter,
  HiX,
  HiRefresh,
  HiDocumentText,
  HiLightningBolt,
  HiBookmark,
  HiCheck,
  HiTrash,
  HiCalendar,
  HiEye,
} from "react-icons/hi";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";

const DEFAULT_CANDIDATE_SKILLS = [
  "React",
  "TypeScript",
  "JavaScript",
  "Node.js",
  "Python",
  "FastAPI",
  "PostgreSQL",
  "Docker",
  "AWS",
  "Tailwind CSS",
];

export default function JobsPage() {
  const { lang, t } = useLanguage();
  const [activeTab, setActiveTab] = useState("browse"); // "browse" | "tracker"
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all"); // "all" | "frontend" | "backend" | "fullstack" | "ai" | "devops"
  const [sortBy, setSortBy] = useState("match"); // "match" | "newest"
  const [candidateSkills, setCandidateSkills] = useState(DEFAULT_CANDIDATE_SKILLS);
  const [newSkill, setNewSkill] = useState("");
  const [selectedJobForModal, setSelectedJobForModal] = useState(null);
  const [matchDetails, setMatchDetails] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  // Application Tracker State
  const [trackerFilter, setTrackerFilter] = useState("all");
  const [applications, setApplications] = useState(() => {
    try {
      const saved = localStorage.getItem("ai_resume_job_applications_v1");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const location = useLocation();
  const navigate = useNavigate();

  // Save applications to localStorage whenever updated
  useEffect(() => {
    try {
      localStorage.setItem("ai_resume_job_applications_v1", JSON.stringify(applications));
    } catch {
      // ignore
    }
  }, [applications]);

  // If skills passed via URL query from dashboard, initialize with them
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const querySkills = params.get("skills");
    if (querySkills) {
      const parsed = querySkills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (parsed.length > 0) {
        setCandidateSkills(parsed);
      }
    }
    const tabParam = params.get("tab");
    if (tabParam === "tracker") {
      setActiveTab("tracker");
    }
  }, [location.search]);

  // Fetch jobs whenever candidate skills, category, sort or remote filter changes
  useEffect(() => {
    fetchJobs();
  }, [remoteOnly, candidateSkills, selectedCategory, sortBy]);

  const fetchJobs = async () => {
    setLoading(true);
    setError("");
    try {
      const skillsParam = candidateSkills.join(",");
      const params = {
        skills: skillsParam,
        remote: remoteOnly,
        sort_by: sortBy,
      };
      if (selectedCategory && selectedCategory !== "all") {
        params.category = selectedCategory;
      }
      if (search.trim()) params.query = search.trim();

      const res = await api.get("/api/jobs", { params });
      if (res.data?.success) {
        setJobs(res.data.jobs || []);
      }
    } catch (err) {
      console.error("Fetch jobs error:", err);
      setError("Failed to load live job circulars. Please check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleAddSkill = (e) => {
    if (e.key === "Enter" || e.type === "click") {
      e.preventDefault();
      const trimmed = newSkill.trim();
      if (trimmed && !candidateSkills.includes(trimmed)) {
        const updated = [...candidateSkills, trimmed];
        setCandidateSkills(updated);
        setNewSkill("");
      }
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setCandidateSkills(candidateSkills.filter((s) => s !== skillToRemove));
  };

  const openMatchModal = async (job) => {
    setSelectedJobForModal(job);
    setModalLoading(true);
    try {
      const res = await api.post("/api/jobs/match", {
        user_skills: candidateSkills,
        job_id: job.id,
        job_title: job.title,
        job_tags: job.tags,
        description: job.description,
      });
      if (res.data?.success) {
        setMatchDetails(res.data);
      }
    } catch (err) {
      console.error("Match detail error:", err);
    } finally {
      setModalLoading(false);
    }
  };

  // 1-Click Tailor Resume for this Job
  const handleTailorResume = (job) => {
    const candidateLower = new Set(candidateSkills.map((s) => s.toLowerCase()));
    const missing = (job.tags || []).filter((t) => !candidateLower.has(t.toLowerCase()));

    // Auto-save into tracker as "Applied / Tailored" if not already tracked
    if (!applications.some((a) => a.id === job.id)) {
      handleToggleTrackJob(job, "Applied");
    }

    if (selectedJobForModal) {
      setSelectedJobForModal(null);
    }

    navigate("/builder", {
      state: {
        tailorForJob: {
          id: job.id,
          title: job.title,
          company: job.company,
          description: job.description,
          skills: job.tags || [],
          missingSkills: missing,
        },
        tab: "personal",
        addSkills: missing,
      },
    });
  };

  // Toggle Tracking Job in Application Tracker
  const handleToggleTrackJob = (job, defaultStatus = "Saved") => {
    const existing = applications.find((a) => a.id === job.id);
    if (existing) {
      setApplications(applications.filter((a) => a.id !== job.id));
    } else {
      const newApp = {
        id: job.id,
        title: job.title,
        company: job.company,
        location: job.location,
        remote: job.remote,
        salary: job.salary,
        tags: job.tags || [],
        description: job.description || "",
        url: job.url || "",
        match_percentage: job.match_percentage || 0,
        status: defaultStatus,
        appliedDate: new Date().toISOString().split("T")[0],
        notes: "",
      };
      setApplications([newApp, ...applications]);
    }
  };

  const handleUpdateAppStatus = (appId, newStatus) => {
    setApplications(
      applications.map((a) => (a.id === appId ? { ...a, status: newStatus } : a))
    );
  };

  const handleUpdateAppNotes = (appId, notes) => {
    setApplications(
      applications.map((a) => (a.id === appId ? { ...a, notes } : a))
    );
  };

  const handleDeleteApplication = (appId) => {
    setApplications(applications.filter((a) => a.id !== appId));
  };

  const getScoreColor = (score) => {
    if (score >= 70) return "text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
    if (score >= 45) return "text-amber-300 bg-amber-500/10 border-amber-500/30";
    return "text-rose-400 bg-rose-500/10 border-rose-500/30";
  };

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case "Offer":
        return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
      case "Interviewing":
        return "bg-purple-500/20 text-purple-300 border-purple-500/40";
      case "Applied":
        return "bg-cyan-500/20 text-cyan-300 border-cyan-500/40";
      case "Rejected":
        return "bg-rose-500/20 text-rose-300 border-rose-500/40";
      default: // Saved
        return "bg-amber-500/20 text-amber-300 border-amber-500/40";
    }
  };

  // Filtered applications
  const filteredApplications =
    trackerFilter === "all"
      ? applications
      : applications.filter((a) => a.status === trackerFilter);

  // Application tracker KPI stats
  const activeInterviewsCount = applications.filter((a) => a.status === "Interviewing").length;
  const offersCount = applications.filter((a) => a.status === "Offer").length;
  const appliedCount = applications.filter((a) => a.status === "Applied").length;
  const savedCount = applications.filter((a) => a.status === "Saved").length;

  return (
    <div className="relative min-h-screen px-4 py-12 text-white sm:px-6 lg:px-8">
      {/* Background glow effects */}
      <div className="pointer-events-none absolute left-10 top-20 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="pointer-events-none absolute right-10 top-40 h-96 w-96 rounded-full bg-purple-600/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3.5 py-1 text-xs font-semibold text-cyan-300 backdrop-blur-xl">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" /> {lang === "bn" ? "লাইভ টেক সার্কুলার ও রিয়েল-টাইম এটিএস ম্যাচিং" : "Live Job Circulars & Real-Time ATS Matching"}
            </div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
              {lang === "bn" ? "আবেদন করুন লাইভ " : "Apply to Live Tech "}
              <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                {lang === "bn" ? "চাকরির সার্কুলারে" : "Job Circulars"}
              </span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-gray-400 sm:text-base">
              {t("jobs.subtitle")}
            </p>
          </div>

          {/* Main View Switcher Tabs */}
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900/90 p-1.5 backdrop-blur-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveTab("browse")}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 transition ${
                activeTab === "browse"
                  ? "bg-cyan-400 text-slate-950 shadow"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{t("jobs.liveBadge", "Live Circulars")} ({jobs.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("tracker")}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 transition ${
                activeTab === "tracker"
                  ? "bg-purple-500 text-white shadow"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <HiBookmark className="text-base" />
              <span>{t("jobs.appTracker", "Application Tracker")}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] ${
                  activeTab === "tracker"
                    ? "bg-white text-purple-900 font-black"
                    : "bg-purple-500/20 text-purple-300"
                }`}
              >
                {applications.length}
              </span>
            </button>
          </div>
        </div>

        {/* =========================================================================
            TAB 1: BROWSE OPENINGS
           ========================================================================= */}
        {activeTab === "browse" && (
          <div className="space-y-6">
            {/* Candidate Skills Profile Strip */}
            <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 backdrop-blur-xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <HiBriefcase className="text-cyan-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-300">
                    {lang === "bn" ? `আপনার বর্তমান রিজিউমে দক্ষতা (${candidateSkills.length})` : `Your Active Resume Skills (${candidateSkills.length})`}
                  </span>
                </div>
                <span className="text-xs text-gray-400">
                  {lang === "bn" ? "দক্ষতা যোগ বা বাদ দিয়ে সার্কুলার র্যাঙ্কিং আপডেট করুন" : "Add or remove skills to re-rank job matches"}
                </span>
              </div>

              <div className="flex flex-wrap gap-2 items-center">
                {candidateSkills.map((skill, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="text-gray-400 hover:text-rose-400"
                      title="Remove skill"
                    >
                      ×
                    </button>
                  </span>
                ))}

                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={handleAddSkill}
                    placeholder={lang === "bn" ? "+ নতুন দক্ষতা..." : "+ Add skill..."}
                    className="rounded-xl border border-white/15 bg-slate-950 px-3 py-1 text-xs text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
                    className="rounded-xl bg-cyan-400 px-2.5 py-1 text-xs font-bold text-slate-950 hover:bg-cyan-300"
                  >
                    {lang === "bn" ? "যোগ" : "Add"}
                  </button>
                </div>
              </div>
            </div>

            {/* Category Filter Pills & Sort Selector */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
                {[
                  { id: "all", label: `🌐 ${t("jobs.allCirculars", "All Circulars")}` },
                  { id: "frontend", label: `💻 ${t("jobs.frontend", "Frontend")}` },
                  { id: "backend", label: `⚙️ ${t("jobs.backend", "Backend")}` },
                  { id: "fullstack", label: `⚡ ${t("jobs.fullstack", "Full Stack")}` },
                  { id: "ai", label: `🧠 ${t("jobs.aiData", "AI & Data")}` },
                  { id: "devops", label: `☁️ ${t("jobs.devopsCloud", "DevOps & Cloud")}` },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-xl transition ${
                      selectedCategory === cat.id
                        ? "bg-cyan-400 text-slate-950 font-bold shadow"
                        : "bg-white/5 text-gray-300 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Sort By Dropdown */}
              <div className="flex items-center gap-2 text-xs">
                <span className="text-gray-400 font-semibold">{t("jobs.sortBy", "Sort By:")}</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-xl border border-white/15 bg-slate-900 px-3 py-1.5 text-xs text-cyan-300 font-bold outline-none cursor-pointer"
                >
                  <option value="match" className="bg-slate-900 text-white">
                    🎯 {t("jobs.highestMatch", "Highest ATS Match %")}
                  </option>
                  <option value="newest" className="bg-slate-900 text-white">
                    🕒 {t("jobs.newest", "Newest Circulars First")}
                  </option>
                </select>
              </div>
            </div>

            {/* Search & Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-md">
              <form onSubmit={handleSearchSubmit} className="flex flex-1 items-center gap-2 min-w-[280px]">
                <div className="relative flex-1">
                  <HiSearch className="absolute left-3.5 top-3 text-gray-400 text-sm" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t("jobs.searchPlaceholder")}
                    className="w-full rounded-xl border border-white/15 bg-slate-950/70 py-2 pl-9 pr-4 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300"
                >
                  {lang === "bn" ? "খুঁজুন" : "Search"}
                </button>
              </form>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={remoteOnly}
                    onChange={(e) => setRemoteOnly(e.target.checked)}
                    className="rounded accent-cyan-400"
                  />
                  🌐 {t("jobs.remoteOnly", "Remote Only")}
                </label>

                <button
                  type="button"
                  onClick={fetchJobs}
                  className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-gray-300 hover:bg-white/10"
                >
                  <HiRefresh /> {lang === "bn" ? "রিফ্রেশ" : "Refresh"}
                </button>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {error}
              </div>
            )}

            {/* Job Cards Grid */}
            {loading ? (
              <div className="py-20 text-center space-y-3">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-cyan-400 border-r-transparent" />
                <p className="text-xs text-gray-400">Aggregating live developer job circulars across Remotive, Jobicy & Arbeitnow...</p>
              </div>
            ) : jobs.length === 0 ? (
              <div className="py-16 text-center rounded-3xl border border-white/10 bg-white/[0.02]">
                <HiBriefcase className="mx-auto text-4xl text-gray-500 mb-2" />
                <h3 className="text-base font-bold text-white">No live circulars found</h3>
                <p className="text-xs text-gray-400 mt-1">Try resetting the search query or selecting "All Circulars".</p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {jobs.map((job) => {
                  const isTracked = applications.some((a) => a.id === job.id);
                  return (
                    <div
                      key={job.id}
                      className="group relative flex flex-col justify-between rounded-3xl border border-white/10 bg-slate-900/50 p-6 backdrop-blur-xl transition hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-slate-900/80"
                    >
                      <div>
                        {/* Live Circular Status Tag & Date */}
                        <div className="flex items-center justify-between gap-2 mb-3 text-[10.5px]">
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 font-bold text-emerald-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            {t("jobs.liveBadge", "Live Circular")}
                          </span>
                          {job.source && (
                            <span className="text-gray-400 font-medium">
                              {job.source}
                            </span>
                          )}
                          {job.posted_date && (
                            <span className="text-gray-400 flex items-center gap-1 ml-auto">
                              <HiCalendar /> {job.posted_date}
                            </span>
                          )}
                        </div>

                        {/* Top Header: Company & Match Score Badge */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 text-lg font-black text-cyan-300 border border-white/10 shrink-0">
                              {job.company.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <h2 className="text-sm font-bold text-white group-hover:text-cyan-300 transition line-clamp-1" title={job.title}>
                                {job.title}
                              </h2>
                              <p className="text-xs font-semibold text-gray-400">{job.company}</p>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-1.5 shrink-0">
                            <div
                              className={`rounded-full border px-2.5 py-0.5 text-xs font-black ${getScoreColor(
                                job.match_percentage
                              )}`}
                            >
                              {job.match_percentage}% {t("jobs.match", "Match")}
                            </div>
                            <button
                              type="button"
                              onClick={() => handleToggleTrackJob(job)}
                              className={`text-[11px] font-semibold flex items-center gap-1 transition ${
                                isTracked
                                  ? "text-purple-300 hover:text-rose-400"
                                  : "text-gray-400 hover:text-white"
                              }`}
                              title={isTracked ? "Click to untrack" : "Save to Application Tracker"}
                            >
                              <HiBookmark className={isTracked ? "text-purple-400" : ""} />
                              <span>{isTracked ? t("jobs.tracked", "Tracked ✓") : t("jobs.track", "+ Track")}</span>
                            </button>
                          </div>
                        </div>

                        {/* Metadata Chips */}
                        <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-gray-400">
                          <span className="flex items-center gap-1 rounded-lg bg-white/5 px-2 py-0.5">
                            {job.remote ? <HiGlobeAlt className="text-cyan-400" /> : <HiLocationMarker />}
                            {job.location}
                          </span>
                          {job.salary && (
                            <span className="flex items-center gap-1 rounded-lg bg-white/5 px-2 py-0.5 text-emerald-400 font-medium">
                              <HiCurrencyDollar /> {job.salary}
                            </span>
                          )}
                        </div>

                        {/* Description preview */}
                        <p className="mt-3 text-xs text-gray-300 line-clamp-2 leading-relaxed">
                          {job.description}
                        </p>

                        {/* Skill Matching Badges */}
                        <div className="mt-4 space-y-1.5">
                          <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">
                            {t("jobs.requiredSkills", "Required Skills:")}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {job.tags.map((tag, idx) => {
                              const hasSkill = candidateSkills.some(
                                (cs) => cs.toLowerCase() === tag.toLowerCase()
                              );
                              return (
                                <span
                                  key={idx}
                                  className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold border ${
                                    hasSkill
                                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                                      : "bg-white/5 text-gray-400 border-white/10"
                                  }`}
                                >
                                  {hasSkill ? `✓ ${tag}` : `+ ${tag}`}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Bottom Actions Bar */}
                      <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openMatchModal(job)}
                          className="text-xs font-bold text-cyan-300 hover:text-cyan-200"
                        >
                          {lang === "bn" ? "ম্যাচ বিশ্লেষণ →" : "Match Analysis →"}
                        </button>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {/* 1-Click Tailor Resume Button */}
                          <button
                            type="button"
                            onClick={() => handleTailorResume(job)}
                            className="inline-flex items-center gap-1 rounded-xl bg-cyan-400 px-3 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-cyan-300 shadow"
                            title="Open builder pre-filled with this role & missing skills"
                          >
                            <HiLightningBolt /> {t("jobs.tailorResume", "⚡ Tailor Resume")}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              navigate("/cover-letter", {
                                state: {
                                  jobTitle: job.title,
                                  company: job.company,
                                  description: job.description,
                                  skills: job.tags,
                                },
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-gray-200 hover:bg-white/10 transition"
                            title="Generate tailored cover letter"
                          >
                            <HiDocumentText className="text-purple-400" /> {lang === "bn" ? "চিঠি" : "Letter"}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              navigate("/interview", {
                                state: {
                                  role: job.title,
                                  jobDescription: job.description,
                                  skills: job.tags,
                                },
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-gray-200 hover:bg-white/10 transition"
                            title="Practice mock interview for this job"
                          >
                            <HiSparkles className="text-cyan-400" /> {lang === "bn" ? "মক" : "Interview"}
                          </button>

                          <a
                            href={job.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-gray-300 hover:bg-white/10"
                            title={t("jobs.applyDirect", "Apply Direct ↗")}
                          >
                            <HiExternalLink />
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 2: APPLICATION TRACKER
           ========================================================================= */}
        {activeTab === "tracker" && (
          <div className="space-y-6">
            {/* KPI Summary Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl">
                <span className="text-xs uppercase font-bold text-gray-400">Total Tracked</span>
                <p className="mt-2 text-3xl font-black text-white">{applications.length}</p>
                <p className="mt-1 text-xs text-gray-400">Jobs saved or applied to</p>
              </div>

              <div className="rounded-3xl border border-cyan-500/20 bg-cyan-500/5 p-5 backdrop-blur-xl">
                <span className="text-xs uppercase font-bold text-cyan-300">Applied</span>
                <p className="mt-2 text-3xl font-black text-cyan-400">{appliedCount}</p>
                <p className="mt-1 text-xs text-gray-400">Resumes & letters dispatched</p>
              </div>

              <div className="rounded-3xl border border-purple-500/20 bg-purple-500/5 p-5 backdrop-blur-xl">
                <span className="text-xs uppercase font-bold text-purple-300">Interviewing</span>
                <p className="mt-2 text-3xl font-black text-purple-400">{activeInterviewsCount}</p>
                <p className="mt-1 text-xs text-gray-400">Screening / Technical stages</p>
              </div>

              <div className="rounded-3xl border border-emerald-500/20 bg-emerald-500/5 p-5 backdrop-blur-xl">
                <span className="text-xs uppercase font-bold text-emerald-300">Offers</span>
                <p className="mt-2 text-3xl font-black text-emerald-400">{offersCount}</p>
                <p className="mt-1 text-xs text-gray-400">Congratulations 🎉</p>
              </div>
            </div>

            {/* Filter Tabs for Application Pipeline */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-900/80 p-3 backdrop-blur-xl">
              <div className="flex flex-wrap gap-1.5 text-xs font-bold">
                {[
                  { id: "all", label: `All (${applications.length})` },
                  { id: "Saved", label: `Saved (${savedCount})` },
                  { id: "Applied", label: `Applied (${appliedCount})` },
                  { id: "Interviewing", label: `Interviewing (${activeInterviewsCount})` },
                  { id: "Offer", label: `Offer (${offersCount})` },
                  {
                    id: "Rejected",
                    label: `Archived (${applications.filter((a) => a.status === "Rejected").length})`,
                  },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTrackerFilter(f.id)}
                    className={`rounded-xl px-3 py-1.5 transition ${
                      trackerFilter === f.id
                        ? "bg-purple-500 text-white shadow font-bold"
                        : "text-gray-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setActiveTab("browse")}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300"
              >
                + Browse More Jobs
              </button>
            </div>

            {/* Application List */}
            {filteredApplications.length === 0 ? (
              <div className="py-20 text-center rounded-3xl border border-white/10 bg-white/[0.02] space-y-3">
                <HiBookmark className="mx-auto text-4xl text-gray-500" />
                <h3 className="text-base font-bold text-white">No applications in this category</h3>
                <p className="text-xs text-gray-400 max-w-sm mx-auto">
                  Click the "+ Track" or "⚡ Tailor Resume" buttons while browsing to save applications into
                  your pipeline.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("browse")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300"
                >
                  <HiSearch /> Explore Matching Tech Jobs
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredApplications.map((app) => (
                  <div
                    key={app.id}
                    className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 backdrop-blur-xl transition hover:border-purple-500/40 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      {/* Left: Company & Role Details */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <h3 className="text-base font-bold text-white">{app.title}</h3>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-black ${getScoreColor(
                              app.match_percentage
                            )}`}
                          >
                            {app.match_percentage}% Match
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-gray-400">
                          {app.company} • {app.location} {app.salary ? `• ${app.salary}` : ""}
                        </p>
                      </div>

                      {/* Right: Status Dropdown & Date */}
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-[11px] text-gray-400 flex items-center gap-1">
                          <HiCalendar /> Added: {app.appliedDate}
                        </span>

                        <select
                          value={app.status}
                          onChange={(e) => handleUpdateAppStatus(app.id, e.target.value)}
                          className={`rounded-xl border px-3 py-1.5 text-xs font-bold outline-none cursor-pointer ${getStatusBadgeColor(
                            app.status
                          )} bg-slate-900`}
                        >
                          <option value="Saved" className="bg-slate-900 text-amber-300">
                            📌 Saved
                          </option>
                          <option value="Applied" className="bg-slate-900 text-cyan-300">
                            📨 Applied
                          </option>
                          <option value="Interviewing" className="bg-slate-900 text-purple-300">
                            🤝 Interviewing
                          </option>
                          <option value="Offer" className="bg-slate-900 text-emerald-300">
                            🎉 Offer Received
                          </option>
                          <option value="Rejected" className="bg-slate-900 text-rose-300">
                            ❌ Archived / Rejected
                          </option>
                        </select>
                      </div>
                    </div>

                    {/* Middle: Notes field */}
                    <div>
                      <input
                        type="text"
                        value={app.notes || ""}
                        onChange={(e) => handleUpdateAppNotes(app.id, e.target.value)}
                        placeholder="Add notes (e.g. Recruiter: Sarah Chen, First round scheduled for Thursday 2pm, Target salary: $170k)..."
                        className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3.5 py-2 text-xs text-gray-300 placeholder-gray-500 focus:border-purple-400 focus:outline-none"
                      />
                    </div>

                    {/* Bottom: Fast Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/5">
                      <div className="flex flex-wrap gap-1.5">
                        {(app.tags || []).slice(0, 5).map((t, idx) => (
                          <span
                            key={idx}
                            className="rounded-lg bg-white/5 px-2 py-0.5 text-[10px] text-gray-400"
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleTailorResume(app)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-300 transition shadow"
                        >
                          <HiLightningBolt /> Open Tailored Resume ⚡
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            navigate("/cover-letter", {
                              state: {
                                jobTitle: app.title,
                                company: app.company,
                                description: app.description,
                                skills: app.tags,
                              },
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-purple-500/30 bg-purple-500/10 px-3 py-1.5 text-xs font-semibold text-purple-200 hover:bg-purple-500/20 transition"
                        >
                          <HiDocumentText className="text-purple-400" /> Cover Letter
                        </button>

                        {app.url && (
                          <a
                            href={app.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-gray-300 hover:bg-white/10"
                            title="Open external job listing"
                          >
                            <HiExternalLink />
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteApplication(app.id)}
                          className="p-1.5 rounded-xl text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
                          title="Remove from tracker"
                        >
                          <HiTrash />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            MATCH DETAILS MODAL
           ========================================================================= */}
        {selectedJobForModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
            <div className="relative w-full max-w-lg rounded-3xl border border-white/15 bg-slate-900 p-6 text-white shadow-2xl space-y-5">
              <button
                type="button"
                onClick={() => setSelectedJobForModal(null)}
                className="absolute right-5 top-5 text-gray-400 hover:text-white text-lg"
              >
                <HiX />
              </button>

              <div>
                <span className="text-xs uppercase font-bold tracking-wider text-cyan-400">
                  ATS Match Analysis
                </span>
                <h3 className="text-xl font-bold mt-1">{selectedJobForModal.title}</h3>
                <p className="text-xs text-gray-400">
                  {selectedJobForModal.company} • {selectedJobForModal.location}
                </p>
              </div>

              {modalLoading ? (
                <div className="py-8 text-center text-xs text-gray-400">Evaluating compatibility...</div>
              ) : matchDetails ? (
                <div className="space-y-4 text-xs">
                  {/* Readiness Banner */}
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4 flex items-center justify-between">
                    <div>
                      <span className="text-gray-400 block text-[11px]">Readiness Verdict</span>
                      <strong className="text-base text-cyan-300">{matchDetails.readiness}</strong>
                    </div>
                    <span className="text-2xl font-black text-cyan-400">
                      {matchDetails.match_percentage}%
                    </span>
                  </div>

                  {/* Advice */}
                  <p className="text-gray-300 leading-relaxed bg-slate-950 p-3 rounded-xl border border-white/10">
                    💡 <b>Recommendation:</b> {matchDetails.advice}
                  </p>

                  {/* Matching vs Missing */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 space-y-1.5">
                      <span className="font-bold text-emerald-400 flex items-center gap-1">
                        <HiCheckCircle /> Matching Skills ({matchDetails.matched_skills.length})
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {matchDetails.matched_skills.map((s, i) => (
                          <span
                            key={i}
                            className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded text-[11px]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 space-y-1.5">
                      <span className="font-bold text-rose-400 flex items-center gap-1">
                        <HiXCircle /> Missing Requirements ({matchDetails.missing_skills.length})
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {matchDetails.missing_skills.map((s, i) => (
                          <span
                            key={i}
                            className="bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded text-[11px]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Apply & Tailor CTAs */}
                  <div className="pt-2 flex flex-wrap justify-end items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedJobForModal(null)}
                      className="px-3.5 py-2 rounded-xl text-xs bg-white/5 text-gray-300 hover:bg-white/10"
                    >
                      Close
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTailorResume(selectedJobForModal)}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-400 text-slate-950 hover:bg-cyan-300 flex items-center gap-1.5 shadow"
                    >
                      <HiLightningBolt /> Tailor Resume in Builder ⚡
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const targetJob = selectedJobForModal;
                        setSelectedJobForModal(null);
                        navigate("/cover-letter", {
                          state: {
                            jobTitle: targetJob.title,
                            company: targetJob.company,
                            description: targetJob.description,
                            skills: targetJob.tags,
                          },
                        });
                      }}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-purple-500/30 bg-purple-500/10 text-purple-300 hover:bg-purple-500/20 flex items-center gap-1.5"
                    >
                      <HiDocumentText /> Cover Letter
                    </button>

                    {selectedJobForModal.url && (
                      <a
                        href={selectedJobForModal.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 text-white hover:bg-white/20 flex items-center gap-1"
                      >
                        Apply <HiExternalLink />
                      </a>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}