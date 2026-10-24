import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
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
} from "react-icons/hi";
import api from "../services/api";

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
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [candidateSkills, setCandidateSkills] = useState(DEFAULT_CANDIDATE_SKILLS);
  const [newSkill, setNewSkill] = useState("");
  const [selectedJobForModal, setSelectedJobForModal] = useState(null);
  const [matchDetails, setMatchDetails] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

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
  }, [location.search]);

  // Fetch jobs whenever candidate skills or remote filter changes
  useEffect(() => {
    fetchJobs();
  }, [remoteOnly, candidateSkills]);

  const fetchJobs = async () => {
    setLoading(true);
    setError("");
    try {
      const skillsParam = candidateSkills.join(",");
      const params = {
        skills: skillsParam,
        remote: remoteOnly,
      };
      if (search.trim()) params.query = search.trim();

      const res = await api.get("/api/jobs", { params });
      if (res.data?.success) {
        setJobs(res.data.jobs || []);
      }
    } catch (err) {
      console.error("Fetch jobs error:", err);
      setError("Failed to load job listings. Please ensure the backend is running.");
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

  const getScoreColor = (score) => {
    if (score >= 70) return "text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
    if (score >= 45) return "text-amber-300 bg-amber-500/10 border-amber-500/30";
    return "text-rose-400 bg-rose-500/10 border-rose-500/30";
  };

  return (
    <div className="relative min-h-screen px-4 py-12 text-white sm:px-6 lg:px-8">
      {/* Background glow effects */}
      <div className="pointer-events-none absolute left-10 top-20 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="pointer-events-none absolute right-10 top-40 h-96 w-96 rounded-full bg-purple-600/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div className="text-center sm:text-left">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3.5 py-1 text-xs font-semibold text-cyan-300 backdrop-blur-xl">
            <HiSparkles /> Smart Job Recommendations
          </div>
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
            Find roles that match{" "}
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              your exact skill profile
            </span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-gray-400 sm:text-base">
            Our AI compares your resume skills against live tech openings to calculate your interview match percentage.
          </p>
        </div>

        {/* Candidate Skills Profile Strip */}
        <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 backdrop-blur-xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <HiBriefcase className="text-cyan-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-gray-300">
                Your Active Resume Skills ({candidateSkills.length})
              </span>
            </div>
            <span className="text-xs text-gray-400">Add or remove skills to re-rank job matches</span>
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
                placeholder="+ Add skill..."
                className="rounded-xl border border-white/15 bg-slate-950 px-3 py-1 text-xs text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="rounded-xl bg-cyan-400 px-2.5 py-1 text-xs font-bold text-slate-950 hover:bg-cyan-300"
              >
                Add
              </button>
            </div>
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
                placeholder="Search job title, company (e.g. Full Stack, Stripe)..."
                className="w-full rounded-xl border border-white/15 bg-slate-950/70 py-2 pl-9 pr-4 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300"
            >
              Search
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
              🌐 Remote Only
            </label>

            <button
              type="button"
              onClick={fetchJobs}
              className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-gray-300 hover:bg-white/10"
            >
              <HiRefresh /> Refresh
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
            <p className="text-xs text-gray-400">Finding the best job matches for your skills...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="py-16 text-center rounded-3xl border border-white/10 bg-white/[0.02]">
            <HiBriefcase className="mx-auto text-4xl text-gray-500 mb-2" />
            <h3 className="text-base font-bold text-white">No job openings found</h3>
            <p className="text-xs text-gray-400 mt-1">Try broadening your search term or remote filter.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="group relative flex flex-col justify-between rounded-3xl border border-white/10 bg-slate-900/50 p-6 backdrop-blur-xl transition hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-slate-900/80"
              >
                <div>
                  {/* Top Header: Company & Match Score Badge */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 text-lg font-black text-cyan-300 border border-white/10">
                        {job.company.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-white group-hover:text-cyan-300 transition">
                          {job.title}
                        </h2>
                        <p className="text-xs font-semibold text-gray-400">{job.company}</p>
                      </div>
                    </div>

                    <div
                      className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-black ${getScoreColor(
                        job.match_percentage
                      )}`}
                    >
                      {job.match_percentage}% Match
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
                      Required Skills:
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

                {/* Bottom Actions */}
                <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => openMatchModal(job)}
                    className="text-xs font-bold text-cyan-300 hover:text-cyan-200"
                  >
                    Match Analysis →
                  </button>

                  <div className="flex items-center gap-2">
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
                      title="Generate tailored cover letter for this role"
                    >
                      <HiDocumentText className="text-cyan-400" /> Letter
                    </button>

                    <a
                      href={job.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition hover:scale-105"
                    >
                      Apply Now <HiExternalLink />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* MATCH DETAILS MODAL */}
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
                <p className="text-xs text-gray-400">{selectedJobForModal.company} • {selectedJobForModal.location}</p>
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
                          <span key={i} className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded text-[11px]">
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
                          <span key={i} className="bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded text-[11px]">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Apply CTA */}
                  <div className="pt-2 flex flex-wrap justify-end items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedJobForModal(null)}
                      className="px-4 py-2 rounded-xl text-xs bg-white/5 text-gray-300 hover:bg-white/10"
                    >
                      Close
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
                      className="px-4 py-2 rounded-xl text-xs font-semibold border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20 flex items-center gap-1.5"
                    >
                      <HiDocumentText /> Generate Cover Letter
                    </button>
                    <a
                      href={selectedJobForModal.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-2 rounded-xl text-xs font-bold bg-cyan-400 text-slate-950 hover:bg-cyan-300 flex items-center gap-1"
                    >
                      Continue to Application <HiExternalLink />
                    </a>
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
