import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import {
  HiDocumentText,
  HiSparkles,
  HiClipboardCopy,
  HiDownload,
  HiPrinter,
  HiRefresh,
  HiCheck,
  HiPencilAlt,
  HiEye,
  HiOfficeBuilding,
  HiBriefcase,
  HiUser,
  HiMail,
  HiPhone,
  HiLocationMarker,
  HiLightningBolt,
  HiCheckCircle,
  HiTag,
  HiArrowRight,
  HiInformationCircle,
} from "react-icons/hi";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

const TONES = [
  { key: "professional", label: "Professional", icon: "💼", desc: "Balanced, polite & corporate standard" },
  { key: "confident", label: "Confident", icon: "⚡", desc: "Bold, metric-driven & high impact" },
  { key: "modern", label: "Modern", icon: "🚀", desc: "Dynamic, conversational & tech-forward" },
  { key: "creative", label: "Creative", icon: "🎨", desc: "Narrative-driven, vibrant & storytelling" },
  { key: "executive", label: "Executive", icon: "👑", desc: "Strategic vision & leadership scale" },
  { key: "entry-level", label: "Entry-Level", icon: "🎓", desc: "Eager, adaptable & growth-focused" },
];

const LENGTHS = [
  { key: "short", label: "Short (~220 words)" },
  { key: "standard", label: "Standard (~350 words)" },
  { key: "detailed", label: "Detailed (~480 words)" },
];

const DEFAULT_FORM = {
  candidateName: "Alex Rivera",
  candidateEmail: "alex.rivera@example.com",
  candidatePhone: "+1 (555) 234-5678",
  candidateLocation: "San Francisco, CA",
  recipientName: "Hiring Team",
  companyName: "CloudScale Technologies",
  jobTitle: "Senior Full Stack Software Engineer",
  jobDescription:
    "We are seeking an experienced Senior Full Stack Engineer proficient in React, Node.js, and cloud architectures to lead system scalability, optimize API latency, and mentor engineers.",
  skills: ["React", "Node.js", "Python", "FastAPI", "PostgreSQL", "Docker", "AWS"],
  experienceSummary:
    "5+ years of experience engineering high-throughput microservices and responsive web applications.",
  standoutAchievement:
    "Architected high-throughput microservices handling 25M+ daily requests while reducing latency by 42%.",
  tone: "confident",
  length: "standard",
};

export default function CoverLetter() {
  const { lang, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState(DEFAULT_FORM);
  const [newSkill, setNewSkill] = useState("");
  const [letterText, setLetterText] = useState("");
  const [subjectLine, setSubjectLine] = useState("");
  const [wordCount, setWordCount] = useState(0);
  const [readingTime, setReadingTime] = useState("");
  const [generationMode, setGenerationMode] = useState("");
  const [activeTab, setActiveTab] = useState("preview"); // "preview" | "edit"

  const [loading, setLoading] = useState(false);
  const [refining, setRefining] = useState(false);
  const [copiedLetter, setCopiedLetter] = useState(false);
  const [copiedSubject, setCopiedSubject] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  // Ingest state passed from Jobs page or Dashboard
  useEffect(() => {
    if (location.state) {
      const { jobTitle, company, description, skills } = location.state;
      setFormData((prev) => ({
        ...prev,
        jobTitle: jobTitle || prev.jobTitle,
        companyName: company || prev.companyName,
        jobDescription: description || prev.jobDescription,
        skills: Array.isArray(skills) && skills.length > 0 ? skills : prev.skills,
      }));
    }
  }, [location.state]);

  // If user is authenticated, fill in user's profile info if default
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        candidateName: user.name || prev.candidateName,
        candidateEmail: user.email || prev.candidateEmail,
      }));
    }
  }, [user]);

  // Auto-generate on initial mount if letter is empty
  useEffect(() => {
    if (!letterText) {
      handleGenerate();
    }
  }, []);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddSkill = (e) => {
    e?.preventDefault();
    const trimmed = newSkill.trim();
    if (trimmed && !formData.skills.includes(trimmed)) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, trimmed],
      }));
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  const handleGenerate = async () => {
    setLoading(true);
    setStatusMessage(null);
    try {
      const payload = {
        candidate_name: formData.candidateName || "Candidate",
        candidate_email: formData.candidateEmail,
        candidate_phone: formData.candidatePhone,
        candidate_location: formData.candidateLocation,
        recipient_name: formData.recipientName || "Hiring Team",
        company_name: formData.companyName || "Target Company",
        job_title: formData.jobTitle || "Desired Role",
        job_description: formData.jobDescription,
        skills: formData.skills,
        experience_summary: formData.experienceSummary,
        standout_achievement: formData.standoutAchievement,
        tone: formData.tone,
        length: formData.length,
      };

      const resp = await api.post("/api/cover-letter/generate", payload);
      if (resp.data.success) {
        setLetterText(resp.data.letter);
        setSubjectLine(resp.data.subject_line || `Application for ${formData.jobTitle} – ${formData.candidateName}`);
        setWordCount(resp.data.word_count || resp.data.letter.split(/\s+/).length);
        setReadingTime(resp.data.estimated_reading_time || "1 min read");
        setGenerationMode(resp.data.generation_mode === "ai_llm" ? "AI Neural Model" : "Smart ATS Engine");
        setStatusMessage({ type: "success", text: "Cover letter generated successfully!" });
      }
    } catch (err) {
      console.error("Cover letter generation error:", err);
      setStatusMessage({
        type: "error",
        text: err.response?.data?.detail || "Failed to generate cover letter. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRefine = async (refinementType) => {
    if (!letterText) return;
    setRefining(true);
    setStatusMessage(null);
    try {
      const payload = {
        letter_text: letterText,
        refinement_type: refinementType,
        target_tone: formData.tone,
        job_title: formData.jobTitle,
        company_name: formData.companyName,
      };
      const resp = await api.post("/api/cover-letter/refine", payload);
      if (resp.data.success && resp.data.refined_letter) {
        setLetterText(resp.data.refined_letter);
        setWordCount(resp.data.word_count || resp.data.refined_letter.split(/\s+/).length);
        setStatusMessage({
          type: "success",
          text: `Applied '${refinementType.replace("_", " ")}' refinement!`,
        });
      }
    } catch (err) {
      console.error("Refinement error:", err);
      setStatusMessage({
        type: "error",
        text: "Could not refine text at this moment.",
      });
    } finally {
      setRefining(false);
    }
  };

  const copyToClipboard = (text, type) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    if (type === "subject") {
      setCopiedSubject(true);
      setTimeout(() => setCopiedSubject(false), 2200);
    } else {
      setCopiedLetter(true);
      setTimeout(() => setCopiedLetter(false), 2200);
    }
  };

  const downloadTxt = () => {
    if (!letterText) return;
    const blob = new Blob([letterText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const sanitizedCompany = (formData.companyName || "company").replace(/[^a-z0-9]/gi, "_").toLowerCase();
    link.download = `Cover_Letter_${sanitizedCompany}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    const originalTitle = document.title;
    const cleanCandidate = (formData.candidateName || "Candidate")
      .trim()
      .replace(/[^a-zA-Z0-9_\- ]/g, "")
      .replace(/\s+/g, "_");
    const cleanCompany = (formData.companyName || "Company")
      .trim()
      .replace(/[^a-zA-Z0-9_\- ]/g, "")
      .replace(/\s+/g, "_");
    document.title = `Cover_Letter_${cleanCandidate}_${cleanCompany}`;

    const prevTab = activeTab;
    if (activeTab !== "preview") {
      setActiveTab("preview");
    }

    setTimeout(() => {
      window.print();
      document.title = originalTitle;
      if (prevTab !== "preview") {
        setActiveTab(prevTab);
      }
    }, 150);
  };

  const loadSample = () => {
    setFormData(DEFAULT_FORM);
    setStatusMessage({ type: "info", text: "Loaded sample profile & job data." });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8 selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Top Banner & Header */}
      <div className="no-print max-w-7xl mx-auto mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300 mb-2">
              <HiSparkles className="text-cyan-400" />
              <span>{t("coverLetter.badge", "AI Cover Letter Studio")}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {lang === "bn" ? "এআই কভার লেটার জেনারেটর" : "AI Cover Letter Generator"}
            </h1>
            <p className="mt-1 text-sm text-gray-400 max-w-2xl">
              {t("coverLetter.subtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={loadSample}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-white/10 bg-white/5 hover:bg-white/10 text-gray-300 transition"
            >
              {lang === "bn" ? "নমুনা তথ্য দিন" : "Fill Sample Data"}
            </button>
            <Link
              to="/jobs"
              className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 transition flex items-center gap-1.5"
            >
              <HiBriefcase /> {t("nav.jobs", "Browse Jobs")}
            </Link>
            <Link
              to="/builder"
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-purple-600 hover:opacity-90 text-slate-950 font-bold transition flex items-center gap-1.5"
            >
              {t("nav.builder", "Resume Builder")} →
            </Link>
          </div>
        </div>

        {/* Status Toast */}
        {statusMessage && (
          <div
            className={`mt-4 p-3 rounded-xl border text-xs flex items-center justify-between ${
              statusMessage.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : statusMessage.type === "error"
                ? "bg-rose-500/10 border-rose-500/30 text-rose-300"
                : "bg-cyan-500/10 border-cyan-500/30 text-cyan-300"
            }`}
          >
            <span>{statusMessage.text}</span>
            <button
              onClick={() => setStatusMessage(null)}
              className="text-gray-400 hover:text-white text-xs font-bold ml-4"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Main Workspace Layout */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* ================= LEFT COLUMN: CONFIGURATION PANEL ================= */}
        <div className="no-print lg:col-span-5 space-y-6">
          {/* Target Job Card */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 backdrop-blur-xl shadow-xl space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <HiOfficeBuilding className="text-lg text-cyan-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                {lang === "bn" ? "আবেদনের পদবী ও কোম্পানি" : "Target Role & Company"}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">
                  {t("coverLetter.targetRole", "Target Job Title *")}
                </label>
                <input
                  type="text"
                  value={formData.jobTitle}
                  onChange={(e) => handleInputChange("jobTitle", e.target.value)}
                  placeholder="e.g. Senior Frontend Engineer"
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">
                  {t("coverLetter.companyName", "Company Name *")}
                </label>
                <input
                  type="text"
                  value={formData.companyName}
                  onChange={(e) => handleInputChange("companyName", e.target.value)}
                  placeholder="e.g. Stripe, Google, Spotify"
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1">
                {lang === "bn" ? "নিয়োগকারী / হায়ারিং ম্যানেজার" : "Recipient / Hiring Manager"}
              </label>
              <input
                type="text"
                value={formData.recipientName}
                onChange={(e) => handleInputChange("recipientName", e.target.value)}
                placeholder="e.g. Hiring Team, Sarah Jenkins, Lead Architect"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1">
                {t("coverLetter.jobDesc", "Job Description / Requirements")}
              </label>
              <textarea
                rows={3}
                value={formData.jobDescription}
                onChange={(e) => handleInputChange("jobDescription", e.target.value)}
                placeholder={lang === "bn" ? "চাকরির বিজ্ঞপ্তি থেকে প্রধান দায়িত্বসমূহ এখানে পেস্ট করুন..." : "Paste key responsibilities or requirements from the job posting..."}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none resize-none"
              />
            </div>
          </div>

          {/* Candidate Profile Details */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 backdrop-blur-xl shadow-xl space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <HiUser className="text-lg text-purple-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                {t("coverLetter.applicantInfo", "Candidate Profile")}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">
                  {t("builder.fullName", "Full Name")}
                </label>
                <input
                  type="text"
                  value={formData.candidateName}
                  onChange={(e) => handleInputChange("candidateName", e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">
                  {t("builder.email", "Email")}
                </label>
                <input
                  type="email"
                  value={formData.candidateEmail}
                  onChange={(e) => handleInputChange("candidateEmail", e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">
                  {t("builder.phone", "Phone")}
                </label>
                <input
                  type="text"
                  value={formData.candidatePhone}
                  onChange={(e) => handleInputChange("candidatePhone", e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">
                  {t("builder.location", "Location")}
                </label>
                <input
                  type="text"
                  value={formData.candidateLocation}
                  onChange={(e) => handleInputChange("candidateLocation", e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1">
                {lang === "bn" ? "প্রধান সাফল্য ও পরিমাপযোগ্য অর্জন" : "Standout Quantified Achievement"}
              </label>
              <input
                type="text"
                value={formData.standoutAchievement}
                onChange={(e) => handleInputChange("standoutAchievement", e.target.value)}
                placeholder={lang === "bn" ? "যেমন: এপিআই লেটেন্সি ৪২% কমিয়েছেন এবং দৈনিক ২৫ মিলিয়ন রিকোয়েস্ট হ্যান্ডেল করেছেন" : "e.g. Reduced API latency by 42% and supported 25M daily requests"}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            {/* Key Skills Tags */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                {lang === "bn" ? "চিঠিতে যুক্ত করার মূল স্কিলসমূহ" : "Key Skills to Feature"}
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {formData.skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500/15 border border-cyan-500/30 px-2 py-0.5 text-xs font-medium text-cyan-300"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="hover:text-white"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddSkill(e)}
                  placeholder={lang === "bn" ? "+ স্কিল যোগ করুন (যেমন GraphQL)..." : "Add skill (e.g. GraphQL)..."}
                  className="flex-1 rounded-xl border border-white/10 bg-black/40 px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-white/10 bg-white/5 hover:bg-white/10 text-gray-200"
                >
                  {lang === "bn" ? "যোগ" : "Add"}
                </button>
              </div>
            </div>
          </div>

          {/* Tone & Length Styling Card */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 backdrop-blur-xl shadow-xl space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <HiSparkles className="text-lg text-amber-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                {lang === "bn" ? "ভাষার ধরণ ও বিস্তৃতি" : "Voice, Tone & Length"}
              </h2>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-2">
                {lang === "bn" ? "ভাষার ধরণ নির্বাচন করুন:" : "Select Voice Tone:"}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { key: "professional", label: lang === "bn" ? "পেশাদার" : "Professional", icon: "💼", desc: lang === "bn" ? "মার্জিত কর্পোরেট রীতি" : "Balanced & corporate standard" },
                  { key: "confident", label: lang === "bn" ? "আত্মবিশ্বাসী" : "Confident", icon: "⚡", desc: lang === "bn" ? "সাফল্য ও মেট্রিক-নির্ভর" : "Bold & high impact" },
                  { key: "modern", label: lang === "bn" ? "মডার্ন টেক" : "Modern", icon: "🚀", desc: lang === "bn" ? "গতিশীল ও টেক-বান্ধব" : "Dynamic & tech-forward" },
                  { key: "creative", label: lang === "bn" ? "সৃজনশীল" : "Creative", icon: "🎨", desc: lang === "bn" ? "গল্পের মতো আকর্ষণীয়" : "Storytelling & vibrant" },
                  { key: "executive", label: lang === "bn" ? "এক্সিকিউটিভ" : "Executive", icon: "👑", desc: lang === "bn" ? "কৌশলগত নেতৃত্ব" : "Strategic vision & scale" },
                  { key: "entry-level", label: lang === "bn" ? "এন্ট্রি-লেভেল" : "Entry-Level", icon: "🎓", desc: lang === "bn" ? "শিখতে উদ্যমী মনোভাব" : "Eager & adaptable" },
                ].map((tTone) => (
                  <button
                    key={tTone.key}
                    type="button"
                    onClick={() => handleInputChange("tone", tTone.key)}
                    className={`flex flex-col items-start p-2.5 rounded-xl border text-left transition ${
                      formData.tone === tTone.key
                        ? "border-cyan-400 bg-cyan-500/20 text-white shadow-lg shadow-cyan-500/10"
                        : "border-white/10 bg-white/5 text-gray-400 hover:border-white/20 hover:text-gray-200"
                    }`}
                  >
                    <span className="text-base">{tTone.icon}</span>
                    <span className="text-xs font-bold text-white mt-1">{tTone.label}</span>
                    <span className="text-[10px] text-gray-400 leading-tight mt-0.5">
                      {tTone.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                {lang === "bn" ? "চিঠির দৈর্ঘ্য ও আয়তন:" : "Target Letter Length:"}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { key: "short", label: lang === "bn" ? "সংক্ষিপ্ত (~২২০ শব্দ)" : "Short (~220 words)" },
                  { key: "standard", label: lang === "bn" ? "স্ট্যান্ডার্ড (~৩৫০ শব্দ)" : "Standard (~350 words)" },
                  { key: "detailed", label: lang === "bn" ? "বিস্তারিত (~৪৮০ শব্দ)" : "Detailed (~480 words)" },
                ].map((len) => (
                  <button
                    key={len.key}
                    type="button"
                    onClick={() => handleInputChange("length", len.key)}
                    className={`py-2 px-2 text-center rounded-xl border text-xs font-semibold transition ${
                      formData.length === len.key
                        ? "border-purple-400 bg-purple-500/20 text-purple-200"
                        : "border-white/10 bg-white/5 text-gray-400 hover:bg-white/10"
                    }`}
                  >
                    {len.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Primary Action Button */}
            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-cyan-500 via-teal-400 to-purple-600 hover:opacity-95 text-slate-950 shadow-xl shadow-cyan-500/20 transition hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="h-4 w-4 border-2 border-slate-950 border-r-transparent rounded-full animate-spin" />
                  {lang === "bn" ? "এআই কভার লেটার তৈরি করছে..." : "Generating Tailored Letter..."}
                </>
              ) : (
                <>
                  <HiSparkles className="text-lg" />
                  {lang === "bn" ? "কভার লেটার তৈরি করুন ✨" : "Generate Cover Letter ✨"}
                </>
              )}
            </button>
          </div>
        </div>

        {/* ================= RIGHT COLUMN: LIVE LETTER WORKSPACE ================= */}
        <div className="lg:col-span-7 space-y-4">
          {/* Top Workspace Toolbar */}
          <div className="no-print rounded-2xl border border-white/10 bg-slate-900/60 p-4 backdrop-blur-xl shadow-xl flex flex-wrap items-center justify-between gap-3">
            {/* View Mode Toggle */}
            <div className="flex items-center gap-1 rounded-xl bg-black/40 p-1 border border-white/10">
              <button
                type="button"
                onClick={() => setActiveTab("preview")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === "preview"
                    ? "bg-cyan-500/20 text-cyan-300 shadow-sm"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <HiEye /> {lang === "bn" ? "প্রিভিউ ভিউ" : "Document View"}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("edit")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === "edit"
                    ? "bg-cyan-500/20 text-cyan-300 shadow-sm"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <HiPencilAlt /> {lang === "bn" ? "সম্পাদনা" : "Edit Text"}
              </button>
            </div>

            {/* Quick Metrics & Engine Info */}
            <div className="flex items-center gap-3 text-xs text-gray-400">
              <span className="font-medium">
                {lang === "bn" ? "শব্দ সংখ্যা: " : "Words: "}<b className="text-white">{wordCount}</b>
              </span>
              <span>•</span>
              <span className="font-medium">
                {lang === "bn" ? "পড়ার সময়: " : "Read: "}<b className="text-white">{readingTime || (lang === "bn" ? "১ মিনিট" : "1 min")}</b>
              </span>
              {generationMode && (
                <>
                  <span>•</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold">
                    {generationMode}
                  </span>
                </>
              )}
            </div>

            {/* Document Actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => copyToClipboard(letterText, "letter")}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-semibold text-gray-200 transition"
                title="Copy entire letter to clipboard"
              >
                {copiedLetter ? (
                  <>
                    <HiCheck className="text-emerald-400" /> {lang === "bn" ? "কপি হয়েছে!" : "Copied!"}
                  </>
                ) : (
                  <>
                    <HiClipboardCopy /> {lang === "bn" ? "কপি" : "Copy"}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={downloadTxt}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-semibold text-gray-200 transition"
                title="Download as .txt file"
              >
                <HiDownload /> .TXT
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-semibold text-gray-200 transition"
                title="Print or export to PDF via browser print"
              >
                <HiPrinter /> {lang === "bn" ? "পিডিএফ / প্রিন্ট" : "Print / PDF"}
              </button>
            </div>
          </div>

          {/* Email Subject Line Box */}
          {subjectLine && (
            <div className="no-print rounded-2xl border border-white/10 bg-slate-900/40 p-3.5 backdrop-blur-xl flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[10px] uppercase font-bold tracking-wider text-cyan-400 shrink-0">
                  Subject Line:
                </span>
                <span className="text-gray-200 font-medium truncate">{subjectLine}</span>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(subjectLine, "subject")}
                className="shrink-0 text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1"
              >
                {copiedSubject ? <HiCheck className="text-emerald-400" /> : <HiClipboardCopy />}
                {copiedSubject ? "Copied" : "Copy"}
              </button>
            </div>
          )}

          {/* AI Refinement Quick Bar */}
          <div className="no-print rounded-2xl border border-purple-500/20 bg-purple-500/5 p-3.5 backdrop-blur-xl flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-purple-300 flex items-center gap-1.5">
              <HiSparkles /> AI Refinements:
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={refining || loading}
                onClick={() => handleRefine("more_persuasive")}
                className="px-2.5 py-1 rounded-lg border border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20 text-purple-200 font-semibold transition disabled:opacity-50"
              >
                🪄 More Persuasive
              </button>
              <button
                type="button"
                disabled={refining || loading}
                onClick={() => handleRefine("more_concise")}
                className="px-2.5 py-1 rounded-lg border border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20 text-purple-200 font-semibold transition disabled:opacity-50"
              >
                ✂️ More Concise
              </button>
              <button
                type="button"
                disabled={refining || loading}
                onClick={() => handleRefine("more_metrics")}
                className="px-2.5 py-1 rounded-lg border border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20 text-purple-200 font-semibold transition disabled:opacity-50"
              >
                📈 Inject Metrics
              </button>
              <button
                type="button"
                disabled={refining || loading}
                onClick={handleGenerate}
                className="px-2.5 py-1 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-gray-300 font-semibold transition disabled:opacity-50 flex items-center gap-1"
                title="Re-generate letter from scratch"
              >
                <HiRefresh className={refining ? "animate-spin" : ""} /> Redo
              </button>
            </div>
          </div>

          {/* Printable & Readable Letter Paper View */}
          <div className="cover-letter-paper rounded-3xl border border-white/15 bg-slate-900/90 shadow-2xl p-8 sm:p-12 font-sans relative overflow-hidden backdrop-blur-xl">
            {/* Subtle decorative watermark/gradient */}
            <div className="no-print absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-cyan-500/5 to-purple-500/5 rounded-full blur-3xl pointer-events-none" />

            {loading ? (
              <div className="py-24 text-center space-y-4">
                <div className="h-10 w-10 border-4 border-cyan-400 border-r-transparent rounded-full animate-spin mx-auto" />
                <p className="text-sm font-semibold text-gray-300">
                  Crafting your personalized cover letter...
                </p>
                <p className="text-xs text-gray-500">
                  Aligning your skills with {formData.companyName}’s requirements
                </p>
              </div>
            ) : activeTab === "edit" ? (
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-2">
                  Edit Letter Directly:
                </label>
                <textarea
                  rows={20}
                  value={letterText}
                  onChange={(e) => {
                    setLetterText(e.target.value);
                    setWordCount(e.target.value.split(/\s+/).filter(Boolean).length);
                  }}
                  className="w-full rounded-2xl border border-white/15 bg-black/60 p-4 text-xs font-mono text-gray-100 leading-relaxed focus:border-cyan-400 focus:outline-none resize-y"
                />
              </div>
            ) : (
              <div className="space-y-6 text-slate-100 text-sm sm:text-base leading-relaxed tracking-normal font-normal">
                {/* Render Letter Paragraphs */}
                {letterText ? (
                  letterText.split("\n\n").map((para, idx) => (
                    <p key={idx} className="whitespace-pre-line leading-relaxed text-slate-200">
                      {para}
                    </p>
                  ))
                ) : (
                  <div className="py-16 text-center text-gray-500 text-sm">
                    No cover letter generated yet. Click "Generate Cover Letter" to begin.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
