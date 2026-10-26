import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  HiSparkles,
  HiLightningBolt,
  HiClock,
  HiCheckCircle,
  HiExclamationCircle,
  HiMicrophone,
  HiStop,
  HiRefresh,
  HiArrowRight,
  HiArrowLeft,
  HiInformationCircle,
  HiPrinter,
  HiBriefcase,
  HiShieldCheck,
  HiChevronDown,
  HiChevronUp,
} from "react-icons/hi";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";

export default function InterviewPrep() {
  const { lang, t } = useLanguage();
  const location = useLocation();

  // Mode: "setup" | "interviewing" | "evaluated" | "scorecard"
  const [stage, setStage] = useState("setup");

  // Setup state
  const [targetRole, setTargetRole] = useState("Senior Full Stack Software Engineer");
  const [experienceLevel, setExperienceLevel] = useState("senior");
  const [interviewType, setInterviewType] = useState("mixed");
  const [jobDescription, setJobDescription] = useState("");
  const [skills, setSkills] = useState(["React", "TypeScript", "Node.js", "PostgreSQL", "Docker", "AWS"]);

  // Sample roles from backend or presets
  const [sampleRoles, setSampleRoles] = useState([]);

  // Active session questions
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  // Active answer state
  const [userAnswer, setUserAnswer] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognitionRef = useRef(null);

  // Evaluation & Results
  const [evaluating, setEvaluating] = useState(false);
  const [currentEvaluation, setCurrentEvaluation] = useState(null);
  const [sessionResults, setSessionResults] = useState([]);
  const [showModelAnswer, setShowModelAnswer] = useState(false);

  // Timer
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  // Pre-load role or skills from route or draft
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const roleParam = location.state?.role || params.get("role");
    const skillsParam = location.state?.skills || params.get("skills");
    const jdParam = location.state?.jobDescription || params.get("jd");

    if (roleParam) setTargetRole(roleParam);
    if (jdParam) setJobDescription(jdParam);
    if (skillsParam) {
      const parsed = Array.isArray(skillsParam)
        ? skillsParam
        : skillsParam.split(",").map((s) => s.trim()).filter(Boolean);
      if (parsed.length > 0) setSkills(parsed);
    } else {
      // Try loading from localStorage builder draft
      try {
        const draft = localStorage.getItem("resume_builder_draft_v1");
        if (draft) {
          const parsed = JSON.parse(draft);
          if (parsed.personalInfo?.targetRole && !roleParam) {
            setTargetRole(parsed.personalInfo.targetRole);
          }
          if (parsed.skills?.length > 0 && !skillsParam) {
            setSkills(parsed.skills.slice(0, 10));
          }
        }
      } catch {
        // ignore
      }
    }

    // Fetch sample roles
    api
      .get("/api/interview/sample-roles")
      .then((res) => {
        if (res.data?.roles) setSampleRoles(res.data.roles);
      })
      .catch(() => {
        // fallback
      });

    // Check Web Speech API
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const recognizer = new SpeechRecognition();
      recognizer.continuous = true;
      recognizer.interimResults = true;
      recognizer.lang = lang === "bn" ? "bn-BD" : "en-US";

      recognizer.onresult = (event) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setUserAnswer((prev) => (prev ? prev + " " + transcript : transcript));
      };

      recognizer.onerror = () => {
        setIsListening(false);
      };

      recognizer.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognizer;
    }
  }, [location, lang]);

  // Timer interval
  useEffect(() => {
    let interval = null;
    if (timerActive && stage === "interviewing") {
      interval = setInterval(() => {
        setSecondsElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive, stage]);

  const toggleSpeechRecognition = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.lang = lang === "bn" ? "bn-BD" : "en-US";
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error("Speech start error:", err);
      }
    }
  };

  const handleStartInterview = async () => {
    setLoadingQuestions(true);
    try {
      const res = await api.post("/api/interview/generate-questions", {
        target_role: targetRole,
        experience_level: experienceLevel,
        interview_type: interviewType,
        job_description: jobDescription,
        skills: skills,
      });

      if (res.data?.questions?.length > 0) {
        setQuestions(res.data.questions);
        setCurrentIndex(0);
        setUserAnswer("");
        setCurrentEvaluation(null);
        setSessionResults([]);
        setSecondsElapsed(0);
        setTimerActive(true);
        setStage("interviewing");
      }
    } catch (err) {
      console.error("Failed to generate questions:", err);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleSelectPresetRole = (roleItem) => {
    setTargetRole(roleItem.title);
    setExperienceLevel(roleItem.level || "senior");
    setInterviewType(roleItem.track || "mixed");
    if (roleItem.default_skills) setSkills(roleItem.default_skills);
  };

  const currentQ = questions[currentIndex] || {};

  const handleSubmitAnswer = async () => {
    if (!userAnswer.trim()) return;
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    setEvaluating(true);
    try {
      const res = await api.post("/api/interview/evaluate-answer", {
        question: currentQ.question,
        category: currentQ.category || "Technical Deep-Dive",
        target_role: targetRole,
        user_answer: userAnswer,
        key_concepts: currentQ.key_concepts || [],
        experience_level: experienceLevel,
      });

      const evalData = res.data;
      setCurrentEvaluation(evalData);
      setSessionResults((prev) => [
        ...prev.filter((r) => r.questionIndex !== currentIndex),
        {
          questionIndex: currentIndex,
          question: currentQ.question,
          category: currentQ.category,
          userAnswer: userAnswer,
          evaluation: evalData,
          timeSpent: secondsElapsed,
        },
      ]);
      setStage("evaluated");
      setShowModelAnswer(false);
    } catch (err) {
      console.error("Evaluation failed:", err);
    } finally {
      setEvaluating(false);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setUserAnswer("");
      setCurrentEvaluation(null);
      setSecondsElapsed(0);
      setStage("interviewing");
    } else {
      setStage("scorecard");
      setTimerActive(false);
    }
  };

  const handleRetryQuestion = () => {
    setStage("interviewing");
    setCurrentEvaluation(null);
    setShowModelAnswer(false);
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  // Average session score
  const totalScore = sessionResults.reduce(
    (acc, item) => acc + (item.evaluation?.score || 0),
    0
  );
  const averageScore = sessionResults.length
    ? Math.round(totalScore / sessionResults.length)
    : 0;

  const handlePrintScorecard = () => {
    window.print();
  };

  return (
    <div className="interview-page min-h-screen text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      {/* Background ambient lighting */}
      <div className="pointer-events-none fixed left-1/4 top-10 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="pointer-events-none fixed right-1/4 top-20 h-96 w-96 rounded-full bg-purple-600/10 blur-3xl" />

      <div className="relative mx-auto max-w-5xl">
        {/* ========================================================
            HEADER
            ======================================================== */}
        <div className="no-print mb-8 text-center sm:text-left flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
              <HiSparkles /> {t("interview.badge", "AI Mock Interviewer & Simulator")}
            </div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl text-white">
              {t("interview.title", "Master Your Next")}{" "}
              <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                {t("interview.titleGradient", "Tech Interview")}
              </span>
            </h1>
            <p className="mt-2 max-w-2xl text-xs sm:text-sm text-gray-400">
              {t("interview.subtitle")}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/builder"
              className="text-xs font-semibold text-gray-300 hover:text-white bg-white/5 border border-white/10 px-3 py-2 rounded-xl"
            >
              ← {t("nav.builder", "Builder")}
            </Link>
            <Link
              to="/jobs"
              className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 bg-cyan-500/10 border border-cyan-400/30 px-3 py-2 rounded-xl"
            >
              {t("nav.jobs", "Live Jobs")} ↗
            </Link>
          </div>
        </div>

        {/* ========================================================
            STAGE 1: SETUP & ROLE CONFIGURATION
            ======================================================== */}
        {stage === "setup" && (
          <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-6 sm:p-8 backdrop-blur-xl space-y-6 shadow-2xl">
            <div className="border-b border-white/10 pb-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <HiBriefcase className="text-cyan-400" />
                {t("interview.setupHeading", "Interview Setup & Configuration")}
              </h2>
              <p className="text-xs text-gray-400 mt-1">
                {lang === "bn"
                  ? "আপনার পছন্দ অনুযায়ী পদবী, অভিজ্ঞতার মাত্রা ও ইন্টারভিউয়ের ধরন নির্বাচন করুন।"
                  : "Choose your target role, experience seniority, and interview track to generate realistic FAANG-grade questions."}
              </p>
            </div>

            {/* Quick-Pick Preset Roles */}
            {sampleRoles.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-2">
                  {lang === "bn" ? "জনপ্রিয় টেক রোলস (এক ক্লিকে নির্বাচন করুন):" : "Popular Tech Roles (Click to auto-fill):"}
                </label>
                <div className="flex flex-wrap gap-2">
                  {sampleRoles.map((r, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectPresetRole(r)}
                      className={`text-xs px-3 py-1.5 rounded-xl border transition ${
                        targetRole === r.title
                          ? "bg-cyan-400 text-slate-950 font-bold border-cyan-400 shadow-md"
                          : "bg-white/5 text-gray-300 border-white/10 hover:bg-white/10"
                      }`}
                    >
                      {r.title}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Target Role */}
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                  {t("interview.targetRole", "Target Role Title")}
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Senior Full Stack Engineer"
                  className="w-full text-xs rounded-xl bg-slate-950 border border-white/15 px-3.5 py-2.5 text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              {/* Experience Seniority Level */}
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                  {t("interview.experienceLevel", "Experience Level")}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {[
                    { id: "junior", label: t("interview.junior", "Junior (0-2y)") },
                    { id: "mid", label: t("interview.mid", "Mid (3-5y)") },
                    { id: "senior", label: t("interview.senior", "Senior (5-8y)") },
                    { id: "lead", label: t("interview.lead", "Staff/Lead (8y+)") },
                  ].map((lvl) => (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setExperienceLevel(lvl.id)}
                      className={`text-xs py-2 px-2 rounded-xl font-semibold border transition text-center ${
                        experienceLevel === lvl.id
                          ? "bg-purple-500 text-white border-purple-400 shadow"
                          : "bg-white/5 text-gray-400 border-white/10 hover:text-white"
                      }`}
                    >
                      {lvl.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Interview Track Selection */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-2">
                {t("interview.interviewTrack", "Interview Track")}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  {
                    id: "mixed",
                    title: t("interview.mixedTrack", "Full Mixed Round"),
                    desc: "Balanced mix of technical deep-dive and STAR behavioral questions.",
                    icon: "⚡",
                  },
                  {
                    id: "technical",
                    title: t("interview.techTrack", "Technical Deep-Dive"),
                    desc: "Code optimization, framework nuances, caching, and database queries.",
                    icon: "💻",
                  },
                  {
                    id: "behavioral_star",
                    title: t("interview.starTrack", "STAR Behavioral"),
                    desc: "Conflict resolution, engineering leadership, and stakeholder management.",
                    icon: "🎯",
                  },
                  {
                    id: "system_design",
                    title: t("interview.systemDesignTrack", "System Design"),
                    desc: "High-scale distributed systems, latency reduction, and microservices.",
                    icon: "🏛️",
                  },
                ].map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => setInterviewType(track.id)}
                    className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between ${
                      interviewType === track.id
                        ? "bg-cyan-500/10 border-cyan-400 text-white shadow-lg shadow-cyan-500/10"
                        : "bg-white/[0.03] border-white/10 text-gray-400 hover:bg-white/[0.06] hover:text-gray-200"
                    }`}
                  >
                    <div>
                      <span className="text-xl">{track.icon}</span>
                      <h3 className="text-xs font-bold text-white mt-2">{track.title}</h3>
                      <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
                        {track.desc}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Job Description */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                {t("interview.jobDescOptional", "Target Job Description (Optional context)")}
              </label>
              <textarea
                rows={3}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder={t("interview.jobDescPlaceholder")}
                className="w-full text-xs rounded-xl bg-slate-950 border border-white/15 p-3 text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            {/* Start Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleStartInterview}
                disabled={loadingQuestions || !targetRole.trim()}
                className="w-full py-4 rounded-2xl font-bold text-sm bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 text-slate-950 shadow-xl hover:scale-[1.01] active:scale-[0.99] transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loadingQuestions ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-950 border-r-transparent rounded-full animate-spin" />
                    <span>{t("interview.generatingQuestions", "Generating 5 Tailored Questions...")}</span>
                  </>
                ) : (
                  <>
                    <span>{t("interview.startInterviewBtn", "🚀 Start Mock Interview")}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ========================================================
            STAGE 2: ACTIVE INTERVIEW ROOM
            ======================================================== */}
        {stage === "interviewing" && currentQ && (
          <div className="space-y-6">
            {/* Top Session Progress Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl border border-white/10 bg-slate-900/80 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-300 bg-cyan-500/10 border border-cyan-400/30 px-3 py-1 rounded-xl">
                  {t("interview.questionNum", "Question")} {currentIndex + 1} {t("interview.of", "of")} {questions.length}
                </span>
                <span className="text-xs text-gray-400 font-semibold hidden sm:inline">
                  • {targetRole} ({experienceLevel})
                </span>
              </div>

              {/* Timer Pill */}
              <div className="flex items-center gap-2 bg-black/40 border border-white/10 px-3 py-1 rounded-xl text-xs font-mono">
                <HiClock className="text-amber-400 text-sm" />
                <span className="text-gray-300 font-bold">{formatTime(secondsElapsed)}</span>
              </div>
            </div>

            {/* Question Display Card */}
            <div className="rounded-3xl border border-cyan-400/30 bg-gradient-to-br from-slate-900 via-cyan-950/20 to-slate-900 p-6 sm:p-8 backdrop-blur-xl space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-300 bg-purple-500/15 border border-purple-500/30 px-2.5 py-0.5 rounded-lg">
                  {currentQ.category || "Technical Interview"}
                </span>
                <span className="text-xs text-gray-400">
                  {currentQ.time_limit_seconds ? `Target: ~${Math.floor(currentQ.time_limit_seconds / 60)} mins` : ""}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-white leading-snug">
                {currentQ.question}
              </h2>

              {/* Context / Purpose */}
              {currentQ.context && (
                <div className="rounded-2xl border border-white/5 bg-slate-950/60 p-3.5 text-xs text-gray-300 flex items-start gap-2.5">
                  <HiInformationCircle className="text-cyan-400 text-base shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block mb-0.5">
                      {t("interview.whyAsked", "Why Interviewers Ask This")}:
                    </span>
                    <span className="text-gray-400 leading-relaxed">{currentQ.context}</span>
                  </div>
                </div>
              )}

              {/* Key Expected Concepts */}
              {currentQ.key_concepts?.length > 0 && (
                <div className="pt-1">
                  <span className="text-[11px] font-semibold text-gray-400 block mb-1.5">
                    {t("interview.keyConceptsExpected", "Key Concepts Expected:")}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {currentQ.key_concepts.map((concept, idx) => (
                      <span
                        key={idx}
                        className="text-[10.5px] px-2.5 py-0.5 rounded-lg bg-white/5 text-cyan-300 border border-white/10 font-medium"
                      >
                        ⚡ {concept}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Answer Input Card with Speech-to-Text */}
            <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-6 backdrop-blur-xl space-y-4 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-gray-200 uppercase tracking-wider">
                  {t("interview.yourAnswer", "Your Answer")}
                </label>

                {/* Speech-to-Text Practice Toggle */}
                {speechSupported && (
                  <button
                    type="button"
                    onClick={toggleSpeechRecognition}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition shadow ${
                      isListening
                        ? "bg-rose-500 text-white animate-pulse"
                        : "bg-white/5 border border-white/15 text-gray-300 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {isListening ? (
                      <>
                        <HiStop className="text-sm" />
                        <span>{t("interview.stopSpeech", "Stop Recording")}</span>
                      </>
                    ) : (
                      <>
                        <HiMicrophone className="text-cyan-400 text-sm" />
                        <span>{t("interview.speakAnswer", "Speak Answer")}</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {isListening && (
                <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                  <span>{t("interview.listening", "Listening... Speak your answer now")}</span>
                </div>
              )}

              <textarea
                rows={6}
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder={t("interview.answerPlaceholder")}
                className="w-full text-xs rounded-2xl bg-slate-950 border border-white/15 p-4 text-white focus:border-cyan-400 focus:outline-none leading-relaxed"
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <span className="text-[11px] text-gray-400">
                  {userAnswer.trim().split(/\s+/).filter(Boolean).length} words
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (currentIndex + 1 < questions.length) {
                        setCurrentIndex((prev) => prev + 1);
                        setUserAnswer("");
                      } else {
                        setStage("scorecard");
                      }
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-white transition"
                  >
                    Skip Question
                  </button>

                  <button
                    type="button"
                    onClick={handleSubmitAnswer}
                    disabled={evaluating || !userAnswer.trim()}
                    className="px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-400 to-purple-400 text-slate-950 shadow-lg hover:scale-105 transition disabled:opacity-50 flex items-center gap-2"
                  >
                    {evaluating ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-slate-950 border-r-transparent rounded-full animate-spin" />
                        <span>{t("interview.evaluating", "AI Evaluating Answer...")}</span>
                      </>
                    ) : (
                      <>
                        <HiLightningBolt />
                        <span>{t("interview.submitAnswer", "Submit for AI Assessment")}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            STAGE 3: INSTANT EVALUATION & FEEDBACK
            ======================================================== */}
        {stage === "evaluated" && currentEvaluation && (
          <div className="space-y-6">
            {/* Scorecard Banner */}
            <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-6 sm:p-8 backdrop-blur-xl space-y-6 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div className="flex items-center gap-4">
                  {/* Score Gauge */}
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-500/10 text-2xl font-black text-cyan-300 shadow-inner">
                    {currentEvaluation.score}
                  </div>
                  <div>
                    <span
                      className={`text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                        currentEvaluation.score >= 80
                          ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                          : currentEvaluation.score >= 60
                          ? "bg-amber-500/10 text-amber-300 border-amber-500/30"
                          : "bg-rose-500/10 text-rose-300 border-rose-500/30"
                      }`}
                    >
                      {currentEvaluation.rating}
                    </span>
                    <h3 className="text-base font-bold text-white mt-1">
                      {currentEvaluation.verdict}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRetryQuestion}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/5 border border-white/10 text-gray-300 hover:text-white transition flex items-center gap-1.5"
                  >
                    <HiRefresh /> {t("interview.retryQuestion", "Retry Question")}
                  </button>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-400 text-slate-950 hover:bg-cyan-300 transition flex items-center gap-1.5 shadow"
                  >
                    <span>
                      {currentIndex + 1 < questions.length
                        ? t("interview.nextQuestion", "Next Question →")
                        : t("interview.finishInterview", "View Final Scorecard")}
                    </span>
                  </button>
                </div>
              </div>

              {/* Strengths & Improvements Columns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Strengths */}
                <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.03] p-4 space-y-2">
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <HiCheckCircle /> {t("interview.strengths", "Key Strengths Demonstrated")}
                  </span>
                  <ul className="space-y-1.5 text-xs text-gray-200">
                    {currentEvaluation.strengths?.map((str, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-emerald-400 mt-0.5">•</span>
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Improvements */}
                <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.03] p-4 space-y-2">
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <HiExclamationCircle /> {t("interview.improvements", "Areas for Improvement")}
                  </span>
                  <ul className="space-y-1.5 text-xs text-gray-200">
                    {currentEvaluation.areas_for_improvement?.map((gap, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-amber-400 mt-0.5">•</span>
                        <span>{gap}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Missing Keywords */}
              {currentEvaluation.missing_keywords?.length > 0 && (
                <div className="pt-2">
                  <span className="text-xs font-bold text-rose-300 block mb-2">
                    {t("interview.missingKeywords", "Missing Concepts / Keywords")}:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {currentEvaluation.missing_keywords.map((kw, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-2.5 py-1 rounded-xl bg-rose-500/10 text-rose-300 border border-rose-500/20 font-medium"
                      >
                        + {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* STAR Framework Feedback (if available) */}
              {currentEvaluation.star_feedback && (
                <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 space-y-2">
                  <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider block">
                    {t("interview.starFeedback", "STAR Framework Analysis")}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
                      <strong className="text-cyan-400 block text-[11px] mb-1">
                        Situation & Task:
                      </strong>
                      <p className="text-gray-300 text-[11px]">
                        {currentEvaluation.star_feedback.situation_task}
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
                      <strong className="text-purple-400 block text-[11px] mb-1">
                        Action Taken:
                      </strong>
                      <p className="text-gray-300 text-[11px]">
                        {currentEvaluation.star_feedback.action}
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
                      <strong className="text-emerald-400 block text-[11px] mb-1">
                        Result & Metrics:
                      </strong>
                      <p className="text-gray-300 text-[11px]">
                        {currentEvaluation.star_feedback.result_metric}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* FAANG Model Answer Accordion */}
              {currentEvaluation.model_answer && (
                <div className="border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModelAnswer(!showModelAnswer)}
                    className="flex items-center justify-between w-full text-xs font-bold text-cyan-400 hover:text-cyan-300"
                  >
                    <span>
                      {showModelAnswer
                        ? t("interview.hideModelAnswer", "Hide Model Answer")
                        : t("interview.showModelAnswer", "💡 View FAANG Staff-Grade Model Answer")}
                    </span>
                    {showModelAnswer ? <HiChevronUp /> : <HiChevronDown />}
                  </button>

                  {showModelAnswer && (
                    <div className="mt-3 p-4 rounded-2xl bg-cyan-950/20 border border-cyan-400/20 text-xs text-gray-200 leading-relaxed font-sans">
                      <p className="italic">"{currentEvaluation.model_answer}"</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================
            STAGE 4: COMPREHENSIVE FINAL SCORECARD
            ======================================================== */}
        {stage === "scorecard" && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-6 sm:p-8 backdrop-blur-xl space-y-6 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                    Session Complete
                  </span>
                  <h2 className="text-2xl font-black text-white mt-1">
                    {t("interview.scorecardTitle", "Interview Performance Scorecard")}
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {targetRole} • {experienceLevel.toUpperCase()} Level • {sessionResults.length} questions answered
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrintScorecard}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white/5 border border-white/15 text-gray-200 hover:bg-white/10 transition flex items-center gap-1.5"
                  >
                    <HiPrinter /> Print Report
                  </button>
                  <button
                    type="button"
                    onClick={() => setStage("setup")}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-400 text-slate-950 hover:bg-cyan-300 transition shadow"
                  >
                    {t("interview.practiceAgain", "Practice Another Session")}
                  </button>
                </div>
              </div>

              {/* Overall Score Badge */}
              <div className="p-6 rounded-2xl bg-gradient-to-r from-cyan-950/40 via-purple-950/30 to-slate-900 border border-cyan-400/30 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs uppercase font-bold text-cyan-300">
                    {t("interview.overallReadiness", "Interview Readiness")}
                  </span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-5xl font-black text-white">{averageScore}</span>
                    <span className="text-xl font-bold text-gray-400">/ 100</span>
                  </div>
                </div>

                <div className="max-w-md text-xs text-gray-300 leading-relaxed">
                  <strong className="text-white block mb-1">
                    {averageScore >= 80
                      ? "🏆 Recommendation: Strong Hire / Clear Pass"
                      : averageScore >= 60
                      ? "⚡ Recommendation: Leaning Hire (Polish metrics)"
                      : "⚠️ Recommendation: Further Preparation Advised"}
                  </strong>
                  {averageScore >= 80
                    ? "Your technical answers demonstrate strong ownership, trade-off clarity, and quantitative results expected by hiring committees."
                    : "Focus on articulating concrete technical metrics and using the STAR framework during behavioral questions."}
                </div>
              </div>

              {/* Question By Question Review */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Detailed Question Breakdown ({sessionResults.length})
                </h3>

                {sessionResults.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl border border-white/10 bg-slate-950/60 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-cyan-300">
                        Q{idx + 1}: {item.category}
                      </span>
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-lg border ${
                          (item.evaluation?.score || 0) >= 80
                            ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                            : (item.evaluation?.score || 0) >= 60
                            ? "bg-amber-500/10 text-amber-300 border-amber-500/30"
                            : "bg-rose-500/10 text-rose-300 border-rose-500/30"
                        }`}
                      >
                        {item.evaluation?.score || 0}/100
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-white">{item.question}</p>
                    <p className="text-xs text-gray-400 bg-white/[0.02] p-2.5 rounded-xl border border-white/5">
                      <span className="text-gray-500 block text-[10px] uppercase font-bold mb-0.5">
                        Your Response:
                      </span>
                      "{item.userAnswer}"
                    </p>

                    {item.evaluation?.verdict && (
                      <p className="text-[11px] text-cyan-300 font-medium">
                        Verdict: {item.evaluation.verdict}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Next Steps CTA */}
              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <Link
                  to="/builder"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300"
                >
                  {t("interview.tailorInBuilder", "Tailor Resume in Builder →")}
                </Link>
                <Link
                  to="/cover-letter"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-400 hover:text-purple-300"
                >
                  Generate Cover Letter for this Role →
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
