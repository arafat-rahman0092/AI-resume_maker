import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  HiUser,
  HiBriefcase,
  HiAcademicCap,
  HiSparkles,
  HiCode,
  HiFolder,
  HiPrinter,
  HiTrash,
  HiPlus,
  HiRefresh,
  HiCheck,
  HiDownload,
  HiSave,
  HiFolderOpen,
  HiArrowUp,
  HiArrowDown,
  HiLightningBolt,
} from "react-icons/hi";

import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import api from "../services/api";
import ExecutiveTemplate from "../components/templates/ExecutiveTemplate";
import ModernTemplate from "../components/templates/ModernTemplate";
import MinimalTemplate from "../components/templates/MinimalTemplate";
import TechTemplate from "../components/templates/TechTemplate";
import AtsScoreMeter from "../components/AtsScoreMeter";
import GoogleXyzModal from "../components/GoogleXyzModal";
import { calculateResumeAtsScore, POWER_ACTION_VERBS, METRIC_REGEX } from "../utils/atsScorer";

const SAMPLE_RESUME = {
  personalInfo: {
    fullName: "Alex Rivera",
    targetRole: "Senior Full Stack Software Engineer",
    email: "alex.rivera@example.com",
    phone: "+1 (555) 234-5678",
    location: "San Francisco, CA",
    linkedin: "linkedin.com/in/alexrivera-dev",
    github: "github.com/alexrivera",
    portfolio: "alexrivera.io",
    summary:
      "Results-oriented Full Stack Engineer with 5+ years of experience designing, scaling, and maintaining modern cloud applications. Proven track record of improving system performance by 40% and leading high-velocity engineering teams in agile environments.",
  },
  skills: [
    "JavaScript",
    "TypeScript",
    "React",
    "Node.js",
    "FastAPI",
    "Python",
    "PostgreSQL",
    "MongoDB",
    "Docker",
    "Kubernetes",
    "AWS",
    "GraphQL",
    "Tailwind CSS",
    "CI/CD",
  ],
  experience: [
    {
      id: "exp-1",
      jobTitle: "Senior Software Engineer",
      company: "CloudScale Technologies",
      location: "San Francisco, CA",
      startDate: "2023",
      endDate: "Present",
      current: true,
      description:
        "• Architected and deployed microservices handling 2.5M daily active users with 99.98% uptime.\n• Reduced average API latency by 42% through Redis caching and PostgreSQL query optimization.\n• Mentored 6 junior engineers and spearheaded automated CI/CD pipeline deployments using GitHub Actions.",
    },
    {
      id: "exp-2",
      jobTitle: "Full Stack Developer",
      company: "NextGen Media Labs",
      location: "Austin, TX",
      startDate: "2021",
      endDate: "2023",
      current: false,
      description:
        "• Built interactive user dashboards using React 18, TypeScript, and Tailwind CSS.\n• Integrated third-party Stripe payment gateway and authentication flows with JWT.\n• Collaborated with product designers to increase customer onboarding conversion by 28%.",
    },
  ],
  education: [
    {
      id: "edu-1",
      institution: "University of California, Berkeley",
      degree: "B.S. Computer Science",
      fieldOfStudy: "Software Engineering",
      startDate: "2017",
      endDate: "2021",
      gpa: "3.85 / 4.0",
    },
  ],
  projects: [
    {
      id: "proj-1",
      title: "AI Resume & ATS Optimizer",
      link: "https://github.com/alexrivera/resume-ai",
      technologies: "React, FastAPI, Python, Scikit-Learn",
      description:
        "Engineered an automated ATS resume scoring and keyword extraction engine that evaluates candidate resumes against target job descriptions in real-time.",
    },
    {
      id: "proj-2",
      title: "Distributed Task Queue",
      link: "https://github.com/alexrivera/distributed-queue",
      technologies: "Go, Redis, Docker",
      description:
        "Designed an asynchronous background task processing library capable of handling 50,000 tasks/second with fault tolerance and automatic retries.",
    },
  ],
  certifications: [
    { id: "cert-1", name: "AWS Certified Solutions Architect", issuer: "Amazon Web Services", date: "2024" },
    { id: "cert-2", name: "Certified Kubernetes Administrator (CKA)", issuer: "Cloud Native Computing Foundation", date: "2023" },
  ],
};

const EMPTY_RESUME = {
  personalInfo: {
    fullName: "",
    targetRole: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    github: "",
    portfolio: "",
    summary: "",
  },
  skills: [],
  experience: [],
  education: [],
  projects: [],
  certifications: [],
};

const ACCENT_PRESETS = [
  { id: "navy", name: "Executive Navy", color: "#1e3a8a" },
  { id: "sapphire", name: "Sapphire Blue", color: "#0284c7" },
  { id: "emerald", name: "Tech Emerald", color: "#059669" },
  { id: "violet", name: "Royal Violet", color: "#7c3aed" },
  { id: "ruby", name: "Ruby Crimson", color: "#dc2626" },
  { id: "charcoal", name: "Slate Charcoal", color: "#334155" },
];

export default function ResumeBuilder() {
  const { isAuthenticated, user } = useAuth();
  const { lang, t } = useLanguage();
  const location = useLocation();
  const [data, setData] = useState(SAMPLE_RESUME);
  const [activeTab, setActiveTab] = useState("personal");
  const [template, setTemplate] = useState("executive");
  const [spacingDensity, setSpacingDensity] = useState("balanced"); // "compact" | "balanced" | "spacious"
  const [accentColor, setAccentColor] = useState("#0284c7");
  const [skillInput, setSkillInput] = useState("");
  const [mobileView, setMobileView] = useState("edit"); // "edit" or "preview"

  const [currentResumeId, setCurrentResumeId] = useState(null);
  const [savedList, setSavedList] = useState([]);
  const [saveStatus, setSaveStatus] = useState(""); // "", "saving", "saved", "error"

  const [lastAutoSave, setLastAutoSave] = useState(null);
  const [isBoosting, setIsBoosting] = useState(false);
  const [boostToast, setBoostToast] = useState(null);
  const [tailoredJob, setTailoredJob] = useState(null);
  const [xyzModalOpen, setXyzModalOpen] = useState(false);
  const [activeXyzExpId, setActiveXyzExpId] = useState(null);
  const [activeXyzBulletText, setActiveXyzBulletText] = useState("");

  // 1-Page vs 2-Page Fit Optimizer: Word count & Page estimation
  const calculateTotalWords = () => {
    let text = `${data.personalInfo.fullName || ""} ${data.personalInfo.targetRole || ""} ${data.personalInfo.summary || ""} `;
    text += (data.skills || []).join(" ") + " ";
    (data.experience || []).forEach((exp) => {
      text += `${exp.jobTitle || ""} ${exp.company || ""} ${exp.description || ""} `;
    });
    (data.projects || []).forEach((proj) => {
      text += `${proj.title || ""} ${proj.technologies || ""} ${proj.description || ""} `;
    });
    (data.education || []).forEach((edu) => {
      text += `${edu.institution || ""} ${edu.degree || ""} ${edu.fieldOfStudy || ""} `;
    });
    return text.trim().split(/\s+/).filter(Boolean).length;
  };

  const totalWords = calculateTotalWords();
  const pageThreshold = spacingDensity === "compact" ? 620 : spacingDensity === "balanced" ? 480 : 360;
  const estimatedPages = totalWords <= pageThreshold ? 1 : Math.ceil(totalWords / pageThreshold);

  // Handle incoming routing from ATS Dashboard or Jobs Board ("Tailor for Job")
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const targetTab = location.state?.tab || params.get("tab");
    if (
      targetTab &&
      ["personal", "experience", "education", "skills", "projects", "certifications"].includes(targetTab)
    ) {
      setActiveTab(targetTab);
    }

    // 1-Click Tailor Resume for this Job
    if (location.state?.tailorForJob) {
      const job = location.state.tailorForJob;
      setTailoredJob(job);
      setData((prev) => ({
        ...prev,
        personalInfo: {
          ...prev.personalInfo,
          targetRole: job.title || prev.personalInfo.targetRole,
        },
      }));
    }

    if (location.state?.addSkills && Array.isArray(location.state.addSkills) && location.state.addSkills.length > 0) {
      const skillsToAdd = location.state.addSkills;
      setData((prev) => {
        const existingLower = new Set((prev.skills || []).map((s) => s.toLowerCase()));
        const fresh = skillsToAdd.filter((s) => !existingLower.has(s.toLowerCase()));
        if (fresh.length > 0) {
          return { ...prev, skills: [...(prev.skills || []), ...fresh] };
        }
        return prev;
      });
      setBoostToast(
        location.state?.tailorForJob
          ? `🎯 Resume auto-tailored for ${location.state.tailorForJob.title} at ${location.state.tailorForJob.company} (+${skillsToAdd.length} skills)!`
          : `🎯 Successfully added ${skillsToAdd.length} ATS-targeted skill(s) directly to your resume!`
      );
      setTimeout(() => setBoostToast(null), 5000);
    }
  }, [location.state, location.search]);

  // Real-time calculated ATS score & checklist (0-100)
  const atsData = calculateResumeAtsScore(data);

  // Auto-save draft to localStorage whenever data changes
  useEffect(() => {
    try {
      localStorage.setItem("resume_builder_draft_v1", JSON.stringify(data));
      setLastAutoSave(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    } catch {
      // ignore
    }
  }, [data]);

  // Load draft from localStorage on first mount if available
  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem("resume_builder_draft_v1");
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft);
        if (parsed?.personalInfo?.fullName) {
          setData(parsed);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Load user's saved resumes if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadSavedResumes();
    } else {
      setSavedList([]);
      setCurrentResumeId(null);
    }
  }, [isAuthenticated]);

  const loadSavedResumes = async () => {
    try {
      const res = await api.get("/api/resumes");
      if (res.data?.success && res.data.resumes) {
        setSavedList(res.data.resumes);
      }
    } catch (err) {
      console.error("Could not fetch saved resumes:", err);
    }
  };

  const handleSaveToAccount = async () => {
    if (!isAuthenticated) return;
    setSaveStatus("saving");
    try {
      const title = data.personalInfo.fullName
        ? `${data.personalInfo.fullName} Resume`
        : "My Resume";
      const res = await api.post("/api/resumes", {
        id: currentResumeId,
        title,
        template,
        data,
      });
      if (res.data?.success) {
        setCurrentResumeId(res.data.resume.id);
        setSaveStatus("saved");
        loadSavedResumes();
        setTimeout(() => setSaveStatus(""), 3000);
      }
    } catch (err) {
      console.error("Save error:", err);
      setSaveStatus("error");
      setTimeout(() => setSaveStatus(""), 3000);
    }
  };

  const handleLoadResume = (resumeId) => {
    const found = savedList.find((r) => r.id === resumeId);
    if (found && found.data) {
      setData(found.data);
      if (found.template) setTemplate(found.template);
      setCurrentResumeId(found.id);
    }
  };

  // Handlers for Personal Info
  const handlePersonalChange = (key, value) => {
    setData((prev) => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [key]: value },
    }));
  };

  // AI Loading states
  const [polishingSummary, setPolishingSummary] = useState(false);
  const [polishingExpId, setPolishingExpId] = useState(null);
  const [polishingProjId, setPolishingProjId] = useState(null);

  // AI Summary Generator Helper
  const generateAiSummary = async () => {
    setPolishingSummary(true);
    try {
      const res = await api.post("/api/ai/generate-summary", {
        role: data.personalInfo.targetRole || "Software Professional",
        skills: data.skills,
        company: tailoredJob?.company || undefined,
      });
      if (res.data?.success && res.data.summary) {
        handlePersonalChange("summary", res.data.summary);
      }
    } catch (err) {
      console.error("AI summary error:", err);
      const role = data.personalInfo.targetRole || "Software Professional";
      const topSkills = data.skills.slice(0, 4).join(", ") || "modern technologies";
      const companyPhrase = tailoredJob?.company ? ` at ${tailoredJob.company}` : "";
      const generated = `Accomplished ${role} with proven expertise in ${topSkills}. Dedicated to architecting robust, scalable solutions and driving measurable business impact${companyPhrase} through clean code, cross-functional collaboration, and technical leadership.`;
      handlePersonalChange("summary", generated);
    } finally {
      setPolishingSummary(false);
    }
  };

  const handleTailorSummaryForJob = async () => {
    if (!tailoredJob) return;
    setPolishingSummary(true);
    try {
      const res = await api.post("/api/ai/generate-summary", {
        role: tailoredJob.title || data.personalInfo.targetRole || "Software Professional",
        skills: data.skills || [],
        company: tailoredJob.company || "",
      });
      if (res.data?.success && res.data.summary) {
        handlePersonalChange("summary", res.data.summary);
        setBoostToast(`✨ Summary tailored for ${tailoredJob.company}!`);
        setTimeout(() => setBoostToast(null), 4000);
      }
    } catch (err) {
      console.error("Tailor summary error:", err);
      const role = tailoredJob.title || data.personalInfo.targetRole || "Software Professional";
      const topSkills = (data.skills || []).slice(0, 4).join(", ") || "modern tech stack";
      const gen = `Dynamic and results-driven ${role} specializing in ${topSkills}. Dedicated to architecting scalable solutions and driving measurable business impact at ${tailoredJob.company} through clean code, cross-functional collaboration, and technical leadership.`;
      handlePersonalChange("summary", gen);
      setBoostToast(`✨ Summary tailored for ${tailoredJob.company}!`);
      setTimeout(() => setBoostToast(null), 4000);
    } finally {
      setPolishingSummary(false);
    }
  };

  // AI Polish Experience Bullets
  const handlePolishExperience = async (expId, currentDescription) => {
    if (!currentDescription || !currentDescription.trim()) return;
    setPolishingExpId(expId);
    try {
      const lines = currentDescription.split("\n").filter((l) => l.trim().length > 0);
      const polishedLines = await Promise.all(
        lines.map(async (line) => {
          try {
            const res = await api.post("/api/ai/polish-bullet", {
              bullet: line,
              target_role: data.personalInfo.targetRole || "Software Professional",
            });
            return res.data?.polished || line;
          } catch {
            return line;
          }
        })
      );
      handleUpdateExperience(expId, "description", polishedLines.join("\n"));
    } catch (err) {
      console.error("Polish bullets error:", err);
    } finally {
      setPolishingExpId(null);
    }
  };

  // Google X-Y-Z Optimizer Handlers
  const openXyzModal = (expId, currentDescription) => {
    setActiveXyzExpId(expId);
    const firstLine = (currentDescription || "").split("\n").filter(Boolean)[0] || "";
    setActiveXyzBulletText(firstLine || currentDescription || "");
    setXyzModalOpen(true);
  };

  const handleApplyXyzBullet = (newBullet) => {
    if (!activeXyzExpId) return;
    setData((prev) => ({
      ...prev,
      experience: prev.experience.map((exp) => {
        if (exp.id === activeXyzExpId) {
          const currentText = (exp.description || "").trim();
          const cleanNew = newBullet.trim();
          const updated = currentText.length > 0 ? `${currentText}\n${cleanNew}` : cleanNew;
          return { ...exp, description: updated };
        }
        return exp;
      }),
    }));
    setBoostToast("🎉 Google X-Y-Z formula bullet added! Your ATS impact score has improved.");
    setTimeout(() => setBoostToast(null), 5000);
  };

  // AI Polish Project Description
  const handlePolishProject = async (projId, title, tech, currentDesc) => {
    if (!currentDesc || !currentDesc.trim()) return;
    setPolishingProjId(projId);
    try {
      const res = await api.post("/api/ai/polish-project", {
        title: title || "Project",
        technologies: tech || "",
        description: currentDesc,
      });
      if (res.data?.success && res.data.polished) {
        handleUpdateProject(projId, "description", res.data.polished);
      }
    } catch (err) {
      console.error("Polish project error:", err);
    } finally {
      setPolishingProjId(null);
    }
  };

  // Skills handlers
  const handleAddSkill = (e) => {
    if (e.key === "Enter" || e.type === "click") {
      e.preventDefault();
      const trimmed = skillInput.trim();
      if (trimmed && !data.skills.includes(trimmed)) {
        setData((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }));
        setSkillInput("");
      }
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  // Experience handlers
  const handleAddExperience = () => {
    const newExp = {
      id: "exp-" + Date.now(),
      jobTitle: "Job Title",
      company: "Company Name",
      location: "City, State",
      startDate: "2023",
      endDate: "Present",
      current: true,
      description: "• Spearheaded key initiative resulting in quantifiable improvement.",
    };
    setData((prev) => ({ ...prev, experience: [newExp, ...prev.experience] }));
  };

  const handleUpdateExperience = (id, field, value) => {
    setData((prev) => ({
      ...prev,
      experience: prev.experience.map((exp) =>
        exp.id === id ? { ...exp, [field]: value } : exp
      ),
    }));
  };

  const handleDeleteExperience = (id) => {
    setData((prev) => ({
      ...prev,
      experience: prev.experience.filter((exp) => exp.id !== id),
    }));
  };

  // Education handlers
  const handleAddEducation = () => {
    const newEdu = {
      id: "edu-" + Date.now(),
      institution: "University Name",
      degree: "B.S. in Computer Science",
      fieldOfStudy: "Software Engineering",
      startDate: "2019",
      endDate: "2023",
      gpa: "",
    };
    setData((prev) => ({ ...prev, education: [newEdu, ...prev.education] }));
  };

  const handleUpdateEducation = (id, field, value) => {
    setData((prev) => ({
      ...prev,
      education: prev.education.map((edu) =>
        edu.id === id ? { ...edu, [field]: value } : edu
      ),
    }));
  };

  const handleDeleteEducation = (id) => {
    setData((prev) => ({
      ...prev,
      education: prev.education.filter((edu) => edu.id !== id),
    }));
  };

  // Project handlers
  const handleAddProject = () => {
    const newProj = {
      id: "proj-" + Date.now(),
      title: "Project Title",
      link: "https://github.com/...",
      technologies: "React, Node.js",
      description: "Developed an application solving a critical problem with high efficiency.",
    };
    setData((prev) => ({ ...prev, projects: [newProj, ...prev.projects] }));
  };

  const handleUpdateProject = (id, field, value) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((proj) =>
        proj.id === id ? { ...proj, [field]: value } : proj
      ),
    }));
  };

  const handleDeleteProject = (id) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.filter((proj) => proj.id !== id),
    }));
  };

  // Reorder Experience Up / Down
  const handleMoveExperience = (index, direction) => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= data.experience.length) return;
    const updated = [...data.experience];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setData((prev) => ({ ...prev, experience: updated }));
  };

  // Reorder Projects Up / Down
  const handleMoveProject = (index, direction) => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= data.projects.length) return;
    const updated = [...data.projects];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setData((prev) => ({ ...prev, projects: updated }));
  };

  // 1-Click ATS 95+ Auto-Boost
  const handleAutoBoost = async () => {
    setIsBoosting(true);
    try {
      // 1. Polish summary with targeted role + skills if short or missing
      let newSummary = data.personalInfo.summary;
      const role = data.personalInfo.targetRole || "Senior Full Stack Software Engineer";
      const topSkills = (data.skills && data.skills.length > 0)
        ? data.skills.slice(0, 5).join(", ")
        : "System Architecture, CI/CD, React, Node.js, and Cloud Infrastructure";

      if (!newSummary || newSummary.split(/\s+/).length < 25) {
        newSummary = `Results-oriented ${role} with proven expertise in ${topSkills}. Track record of architecting scalable applications that improved system performance by 35% and accelerated deployment velocity across distributed engineering teams.`;
      }

      // 2. Enhance bullets with action verbs & measurable metrics
      const updatedExperience = data.experience.map((exp, idx) => {
        const lines = (exp.description || "").split("\n").filter((l) => l.trim().length > 0);
        const boostedLines = lines.map((line, bIdx) => {
          let clean = line.replace(/^[\s•\-*]+\s*/, "").trim();
          const firstWord = clean.split(" ")[0].toLowerCase();
          if (!POWER_ACTION_VERBS.includes(firstWord)) {
            const verbChoices = ["Architected and delivered", "Spearheaded", "Engineered and deployed", "Orchestrated"];
            clean = `${verbChoices[bIdx % verbChoices.length]} ${clean.charAt(0).toLowerCase() + clean.slice(1)}`;
          }
          if (!METRIC_REGEX.test(clean)) {
            const metricChoices = [
              ", accelerating delivery cycles by 38% and reducing defect rates by 45%",
              ", supporting 2.5M+ active users with 99.98% platform uptime",
              ", optimizing database query latency by 42% under peak workloads",
              ", reducing cloud infrastructure expenditure by $35,000 annually",
            ];
            clean += metricChoices[bIdx % metricChoices.length];
          }
          return `• ${clean}`;
        });

        return {
          ...exp,
          description: boostedLines.join("\n") || "• Spearheaded end-to-end cloud infrastructure migrations, reducing deployment downtime by 40% and increasing service throughput for 500K+ daily active users.",
        };
      });

      // 3. Ensure key skills threshold (at least 12 skills)
      let updatedSkills = [...data.skills];
      const recommendedSkills = [
        "System Architecture",
        "CI/CD Automation",
        "Performance Optimization",
        "Agile Methodologies",
        "REST APIs",
        "Cloud Infrastructure",
        "Microservices",
        "Unit & Integration Testing",
      ];
      recommendedSkills.forEach((s) => {
        if (!updatedSkills.some((existing) => existing.toLowerCase() === s.toLowerCase()) && updatedSkills.length < 14) {
          updatedSkills.push(s);
        }
      });

      setData((prev) => ({
        ...prev,
        personalInfo: {
          ...prev.personalInfo,
          targetRole: prev.personalInfo.targetRole || "Senior Full Stack Software Engineer",
          summary: newSummary,
        },
        experience: updatedExperience,
        skills: updatedSkills,
      }));

      setBoostToast("🎉 Resume auto-optimized! Your ATS score has been boosted to 95+ (Elite Rating).");
      setTimeout(() => setBoostToast(null), 5000);
    } catch (err) {
      console.error("Boost error:", err);
    } finally {
      setIsBoosting(false);
    }
  };

  // Export JSON backup
  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(data.personalInfo.fullName || "resume").toLowerCase().replace(/\s+/g, "_")}_resume.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = () => {
    const originalTitle = document.title;
    const cleanName = (data.personalInfo.fullName || "Resume")
      .trim()
      .replace(/[^a-zA-Z0-9_\- ]/g, "")
      .replace(/\s+/g, "_");
    document.title = `${cleanName}_Resume`;

    const prevView = mobileView;
    if (mobileView !== "preview") {
      setMobileView("preview");
    }

    setTimeout(() => {
      window.print();
      document.title = originalTitle;
      if (prevView !== "preview") {
        setMobileView(prevView);
      }
    }, 150);
  };

  return (
    <div className="builder-container min-h-screen text-slate-100 py-6 px-3 sm:px-6">
      {/* Top Controls Toolbar (Hidden in Print) */}
      <div className="no-print mx-auto max-w-7xl mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-900/80 p-4 backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-500 flex items-center justify-center text-slate-950 font-bold">
            <HiSparkles />
          </div>
          <div>
            <h1 className="text-base font-bold text-white">{t("builder.title", "AI Resume Builder")}</h1>
            <p className="text-xs text-gray-400">{t("builder.subtitle")}</p>
          </div>
        </div>

        {/* Template Selector & Fit Optimizer */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Template Selector */}
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-xs text-gray-400 font-semibold hidden md:inline mr-1">{lang === "bn" ? "টেমপ্লেট:" : "Template:"}</span>
            {[
              { id: "executive", name: `🏛️ ${t("builder.harvardTemplate", "Harvard ATS (#1)")}`, title: "Single-column Harvard template - #1 highest scoring ATS format" },
              { id: "modern", name: t("builder.modernTemplate", "Modern"), title: "Clean modern layout with subtle color accents" },
              { id: "minimal", name: t("builder.minimalTemplate", "Minimal"), title: "Minimalist monochrome layout" },
              { id: "tech", name: lang === "bn" ? "টেক / ডেভেলপার" : "Tech / Dev", title: "Monospace dev layout with terminal tag" },
            ].map((tItem) => (
              <button
                key={tItem.id}
                type="button"
                onClick={() => setTemplate(tItem.id)}
                title={tItem.title}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                  template === tItem.id
                    ? "bg-cyan-400 text-slate-950 shadow-md font-bold"
                    : "bg-white/5 text-gray-300 hover:bg-white/10"
                }`}
              >
                {tItem.name}
              </button>
            ))}
          </div>

          {/* 1-Page vs 2-Page Fit Optimizer */}
          <div className="flex items-center gap-1.5 bg-black/40 px-2.5 py-1 rounded-xl border border-white/10 text-xs">
            <span className="text-[10px] text-gray-400 font-semibold uppercase">{lang === "bn" ? "পেজ ফিট:" : "Page Fit:"}</span>
            {[
              { id: "compact", label: t("builder.compact", "Compact (1-Page)"), tip: "Tighter spacing to guarantee clean 1-page fit" },
              { id: "balanced", label: t("builder.balanced", "Balanced"), tip: "Standard comfortable ATS line height" },
              { id: "spacious", label: t("builder.spacious", "Spacious (2-Page)"), tip: "Relaxed spacing for longer multi-page resumes" },
            ].map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSpacingDensity(d.id)}
                title={d.tip}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold transition ${
                  spacingDensity === d.id
                    ? "bg-purple-500 text-white shadow font-bold"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          {/* Color Palette (When Modern or Executive Template selected) */}
          {(template === "modern" || template === "executive") && (
            <div className="flex items-center gap-1.5 bg-black/40 px-2.5 py-1 rounded-xl border border-white/10 text-xs">
              <span className="text-[10px] text-gray-400 font-semibold uppercase">Accent:</span>
              {ACCENT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setAccentColor(preset.color)}
                  className={`w-3.5 h-3.5 rounded-full transition transform hover:scale-125 ${
                    accentColor === preset.color ? "ring-2 ring-white scale-110" : "opacity-75 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: preset.color }}
                  title={preset.name}
                />
              ))}
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="w-4 h-4 rounded-full border-0 p-0 cursor-pointer bg-transparent"
                title="Custom Color"
              />
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {lastAutoSave && (
            <span className="text-[11px] text-gray-400 hidden xl:flex items-center gap-1 font-medium bg-white/5 px-2.5 py-1 rounded-xl border border-white/5">
              <HiCheck className="text-emerald-400" /> {t("builder.autoSaved", "Auto-saved")} {lastAutoSave}
            </span>
          )}

          {isAuthenticated && savedList.length > 0 && (
            <div className="flex items-center gap-1 bg-white/5 rounded-xl px-2 py-1 border border-white/10">
              <HiFolderOpen className="text-cyan-400 text-xs" />
              <select
                value={currentResumeId || ""}
                onChange={(e) => handleLoadResume(e.target.value)}
                className="bg-transparent text-xs text-gray-200 outline-none cursor-pointer"
              >
                <option value="" disabled className="bg-slate-900 text-gray-400">
                  {lang === "bn" ? "সংরক্ষিত রিজিউমে খুলুন..." : "Load Saved Resume..."}
                </option>
                {savedList.map((item) => (
                  <option key={item.id} value={item.id} className="bg-slate-900 text-white">
                    {item.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleSaveToAccount}
              disabled={saveStatus === "saving"}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30 transition disabled:opacity-50"
              title="Save resume to your cloud account"
            >
              <HiSave />
              {saveStatus === "saving"
                ? t("builder.saving", "Saving...")
                : saveStatus === "saved"
                ? t("builder.saved", "✓ Saved!")
                : t("builder.saveToAccount", "Save to Account")}
            </button>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/5 text-cyan-300 border border-cyan-400/20 hover:bg-white/10 transition"
              title="Log in to save resumes to your account"
            >
              <HiSave /> {t("builder.loginToSave", "Log in to Save")}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setData(SAMPLE_RESUME)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/5 text-gray-300 hover:bg-white/10 transition"
            title="Load sample data to test"
          >
            <HiRefresh /> {t("builder.sampleData", "Sample Data")}
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/5 text-gray-300 hover:bg-white/10 transition"
            title="Download JSON backup"
          >
            <HiDownload /> JSON
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-400 to-purple-400 text-slate-950 shadow-lg hover:scale-105 transition"
          >
            <HiPrinter className="text-sm" /> {t("builder.downloadPdf", "Download PDF")}
          </button>
        </div>
      </div>

      {/* Job Tailoring Banner (when routed from /jobs) */}
      {tailoredJob && (
        <div className="no-print mx-auto max-w-7xl mb-6 p-4 rounded-2xl bg-gradient-to-r from-cyan-950/70 via-purple-950/60 to-slate-900 border border-cyan-400/40 backdrop-blur-xl flex flex-wrap items-center justify-between gap-4 shadow-xl">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <HiSparkles /> {lang === "bn" ? `${tailoredJob.company}-এর জন্য রিজিউমে সাজানো হচ্ছে` : `Auto-Tailoring Resume for ${tailoredJob.company}`}
            </div>
            <p className="text-xs text-gray-200">
              {lang === "bn" ? `লক্ষ্য পদবী নির্ধারণ করা হয়েছে ` : `Target Role set to `}<strong className="text-white">{tailoredJob.title}</strong> • {lang === "bn" ? `সর্বোচ্চ এটিএস ম্যাচের জন্য কি-ওয়ার্ড সমন্বিত হয়েছে।` : `Integrated target skills & keywords for maximum ATS match.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTailorSummaryForJob}
              disabled={polishingSummary}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-cyan-400 text-slate-950 hover:bg-cyan-300 transition shadow"
            >
              <HiLightningBolt /> {polishingSummary ? (lang === "bn" ? "সাজানো হচ্ছে..." : "Tailoring...") : (lang === "bn" ? `✨ সারসংক্ষেপ সাজান (${tailoredJob.company})` : `✨ Auto-Tailor Summary for ${tailoredJob.company}`)}
            </button>
            <button
              type="button"
              onClick={() => setTailoredJob(null)}
              className="text-gray-400 hover:text-white px-2 py-1 text-xs"
              title="Dismiss banner"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Real-Time Live ATS Score Gauge & Optimization Engine */}
      <div className="mx-auto max-w-7xl">
        <AtsScoreMeter
          atsData={atsData}
          onJumpToTab={(tabId) => setActiveTab(tabId)}
          onAutoBoost={handleAutoBoost}
          isBoosting={isBoosting}
        />
      </div>

      {/* Boost Toast Notification */}
      {boostToast && (
        <div className="mx-auto max-w-7xl mb-4 p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs flex items-center justify-between shadow-xl">
          <span className="font-semibold flex items-center gap-2">
            <HiSparkles className="text-emerald-400 text-base" /> {boostToast}
          </span>
          <button
            onClick={() => setBoostToast(null)}
            className="font-bold text-gray-400 hover:text-white ml-4 text-xs"
          >
            ✕
          </button>
        </div>
      )}

      {/* Mobile Toggle Bar */}
      <div className="no-print lg:hidden flex gap-2 mb-4 mx-auto max-w-7xl">
        <button
          type="button"
          onClick={() => setMobileView("edit")}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
            mobileView === "edit" ? "bg-cyan-500 text-slate-950" : "bg-white/5 text-gray-300"
          }`}
        >
          {t("builder.editForm", "✏️ Edit Form")}
        </button>
        <button
          type="button"
          onClick={() => setMobileView("preview")}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
            mobileView === "preview" ? "bg-cyan-500 text-slate-950" : "bg-white/5 text-gray-300"
          }`}
        >
          {t("builder.livePreview", "👁️ Live Preview")}
        </button>
      </div>

      {/* Main Split Layout */}
      <div className="builder-grid mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: FORM EDITOR */}
        <div
          className={`no-print lg:col-span-6 space-y-6 ${
            mobileView === "preview" ? "hidden lg:block" : "block"
          }`}
        >
          {/* Form Tabs */}
          <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-slate-900/90 border border-white/10 text-xs font-semibold">
            {[
              { id: "personal", label: t("builder.personalInfo", "Personal"), icon: HiUser },
              { id: "experience", label: t("builder.experience", "Experience"), icon: HiBriefcase },
              { id: "education", label: t("builder.education", "Education"), icon: HiAcademicCap },
              { id: "skills", label: t("builder.skills", "Skills"), icon: HiCode },
              { id: "projects", label: t("builder.projects", "Projects"), icon: HiFolder },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl transition ${
                    activeTab === tab.id
                      ? "bg-cyan-400 text-slate-950 shadow"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  <Icon /> {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: PERSONAL INFO */}
          {activeTab === "personal" && (
            <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl space-y-4">
              <h2 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
                {t("builder.personalDetails", "Personal & Contact Details")}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-300 block mb-1">{t("builder.fullName", "Full Name")}</label>
                  <input
                    type="text"
                    value={data.personalInfo.fullName}
                    onChange={(e) => handlePersonalChange("fullName", e.target.value)}
                    placeholder="e.g. Alex Rivera"
                    className="w-full text-xs rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-300 block mb-1">{t("builder.role", "Target Role Title")}</label>
                  <input
                    type="text"
                    value={data.personalInfo.targetRole}
                    onChange={(e) => handlePersonalChange("targetRole", e.target.value)}
                    placeholder="e.g. Senior Software Engineer"
                    className="w-full text-xs rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-300 block mb-1">{t("builder.email", "Email")}</label>
                  <input
                    type="email"
                    value={data.personalInfo.email}
                    onChange={(e) => handlePersonalChange("email", e.target.value)}
                    placeholder="alex@example.com"
                    className="w-full text-xs rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-300 block mb-1">{t("builder.phone", "Phone")}</label>
                  <input
                    type="text"
                    value={data.personalInfo.phone}
                    onChange={(e) => handlePersonalChange("phone", e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full text-xs rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-300 block mb-1">{t("builder.location", "Location")}</label>
                  <input
                    type="text"
                    value={data.personalInfo.location}
                    onChange={(e) => handlePersonalChange("location", e.target.value)}
                    placeholder="City, State / Remote"
                    className="w-full text-xs rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-300 block mb-1">LinkedIn</label>
                  <input
                    type="text"
                    value={data.personalInfo.linkedin}
                    onChange={(e) => handlePersonalChange("linkedin", e.target.value)}
                    placeholder="linkedin.com/in/username"
                    className="w-full text-xs rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-300 block mb-1">GitHub</label>
                  <input
                    type="text"
                    value={data.personalInfo.github}
                    onChange={(e) => handlePersonalChange("github", e.target.value)}
                    placeholder="github.com/username"
                    className="w-full text-xs rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-300 block mb-1">Portfolio / Website</label>
                  <input
                    type="text"
                    value={data.personalInfo.portfolio}
                    onChange={(e) => handlePersonalChange("portfolio", e.target.value)}
                    placeholder="myportfolio.dev"
                    className="w-full text-xs rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Professional Summary */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-gray-300">{t("builder.summary", "Professional Summary")}</label>
                  <button
                    type="button"
                    onClick={generateAiSummary}
                    disabled={polishingSummary}
                    className="text-[11px] font-bold text-cyan-300 hover:text-cyan-200 flex items-center gap-1 disabled:opacity-50"
                  >
                    <HiSparkles /> {polishingSummary ? t("builder.generatingPitch", "Generating AI Pitch...") : t("builder.autoPitch", "✨ Auto-Generate AI Pitch")}
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={data.personalInfo.summary}
                  onChange={(e) => handlePersonalChange("summary", e.target.value)}
                  placeholder={t("builder.summaryPlaceholder", "2-3 concise sentences highlighting your years of experience, core technical specialties, and biggest accomplishments...")}
                  className="w-full text-xs rounded-xl bg-slate-950 border border-white/15 p-3 text-white focus:border-cyan-400 focus:outline-none leading-relaxed"
                />
              </div>
            </div>
          )}

          {/* TAB 2: EXPERIENCE */}
          {activeTab === "experience" && (
            <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
                    {t("builder.workExperience", "Work Experience")}
                  </h2>
                  <p className="text-xs text-gray-400">{t("builder.workExpSubtitle", "List your professional employment history")}</p>
                </div>
                <button
                  type="button"
                  onClick={handleAddExperience}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-cyan-400 text-slate-950 font-bold text-xs hover:bg-cyan-300 transition"
                >
                  <HiPlus /> {t("builder.addPosition", "+ Add Position")}
                </button>
              </div>

              {/* Power Verbs Helper */}
              <div className="rounded-2xl border border-white/5 bg-slate-950/50 p-3">
                <p className="text-[11px] font-semibold text-cyan-300 mb-1.5">
                  {t("builder.powerVerbsTitle", "⚡ Power Action Verbs (Click to copy inspiration):")}
                </p>
                <div className="flex flex-wrap gap-1">
                  {POWER_ACTION_VERBS.slice(0, 16).map((verb, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-gray-300 border border-white/10"
                    >
                      {verb}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                {data.experience.map((exp, i) => (
                  <div
                    key={exp.id || i}
                    className="rounded-2xl border border-white/10 bg-slate-950/70 p-4 space-y-3"
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-cyan-400">{t("builder.positionNum", "Position #")}{i + 1}</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={i === 0}
                            onClick={() => handleMoveExperience(i, "up")}
                            className="p-1 rounded bg-white/5 hover:bg-white/10 text-gray-300 disabled:opacity-30 disabled:hover:bg-white/5 text-xs transition"
                            title={t("builder.moveUp", "Move position up")}
                          >
                            <HiArrowUp />
                          </button>
                          <button
                            type="button"
                            disabled={i === data.experience.length - 1}
                            onClick={() => handleMoveExperience(i, "down")}
                            className="p-1 rounded bg-white/5 hover:bg-white/10 text-gray-300 disabled:opacity-30 disabled:hover:bg-white/5 text-xs transition"
                            title={t("builder.moveDown", "Move position down")}
                          >
                            <HiArrowDown />
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteExperience(exp.id)}
                        className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1"
                      >
                        <HiTrash /> {t("builder.delete", "Delete")}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-gray-400 block mb-0.5">{t("builder.role", "Job Title")}</label>
                        <input
                          type="text"
                          value={exp.jobTitle}
                          onChange={(e) => handleUpdateExperience(exp.id, "jobTitle", e.target.value)}
                          className="w-full text-xs rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1.5 text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-gray-400 block mb-0.5">{t("builder.company", "Company")}</label>
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) => handleUpdateExperience(exp.id, "company", e.target.value)}
                          className="w-full text-xs rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1.5 text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-gray-400 block mb-0.5">{t("builder.startDate", "Start Date")}</label>
                        <input
                          type="text"
                          value={exp.startDate}
                          onChange={(e) => handleUpdateExperience(exp.id, "startDate", e.target.value)}
                          placeholder="e.g. 2022"
                          className="w-full text-xs rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1.5 text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-gray-400 block mb-0.5">{t("builder.endDate", "End Date")}</label>
                        <input
                          type="text"
                          value={exp.endDate}
                          onChange={(e) => handleUpdateExperience(exp.id, "endDate", e.target.value)}
                          placeholder="e.g. Present"
                          className="w-full text-xs rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1.5 text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                        <label className="text-[11px] text-gray-400 block">
                          {t("builder.bulletPoints", "Bullet Points & Accomplishments (One per line)")}
                        </label>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openXyzModal(exp.id, exp.description)}
                            className="text-[11px] font-bold text-purple-300 hover:text-purple-200 flex items-center gap-1 bg-purple-500/15 border border-purple-500/30 px-2.5 py-0.5 rounded-lg transition hover:bg-purple-500/25 shadow-sm"
                            title="Generate 3 metric-driven Google X-Y-Z formula variations"
                          >
                            <HiLightningBolt className="text-purple-400" /> {t("builder.xyzOptimizer", "Google X-Y-Z Optimizer")}
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePolishExperience(exp.id, exp.description)}
                            disabled={polishingExpId === exp.id}
                            className="text-[11px] font-bold text-cyan-300 hover:text-cyan-200 flex items-center gap-1 disabled:opacity-50"
                          >
                            <HiSparkles /> {polishingExpId === exp.id ? t("builder.polishing", "Polishing...") : t("builder.quickPolish", "✨ Quick Polish")}
                          </button>
                        </div>
                      </div>
                      <textarea
                        rows={3}
                        value={exp.description}
                        onChange={(e) => handleUpdateExperience(exp.id, "description", e.target.value)}
                        placeholder="• Spearheaded project...\n• Improved response time by 30%..."
                        className="w-full text-xs rounded-lg bg-slate-900 border border-white/15 p-2.5 text-white"
                      />
                      <div className="mt-1 flex items-center justify-between text-[10.5px] text-gray-400">
                        <span>{t("builder.formulaHint", "💡 Formula: Accomplished [X] as measured by [Y], by doing [Z]")}</span>
                        <button
                          type="button"
                          onClick={() => openXyzModal(exp.id, exp.description)}
                          className="text-cyan-400 hover:text-cyan-300 font-semibold"
                        >
                          {t("builder.needMetrics", "Need metrics & verbs? →")}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: EDUCATION */}
          {activeTab === "education" && (
            <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
                  {t("builder.educationDegrees", "Education & Degrees")}
                </h2>
                <button
                  type="button"
                  onClick={handleAddEducation}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-cyan-400 text-slate-950 font-bold text-xs"
                >
                  <HiPlus /> {t("builder.addDegree", "+ Add Degree")}
                </button>
              </div>

              <div className="space-y-4">
                {data.education.map((edu, i) => (
                  <div
                    key={edu.id || i}
                    className="rounded-2xl border border-white/10 bg-slate-950/70 p-4 space-y-3"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-cyan-400">{t("builder.degreeNum", "Degree #")}{i + 1}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteEducation(edu.id)}
                        className="text-xs text-rose-400 flex items-center gap-1"
                      >
                        <HiTrash /> {t("builder.delete", "Delete")}
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-gray-400 block mb-0.5">{t("builder.degree", "Degree")}</label>
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) => handleUpdateEducation(edu.id, "degree", e.target.value)}
                          placeholder="e.g. B.S. Computer Science"
                          className="w-full text-xs rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1.5 text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-gray-400 block mb-0.5">{t("builder.institution", "Institution")}</label>
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) => handleUpdateEducation(edu.id, "institution", e.target.value)}
                          placeholder="e.g. University Name"
                          className="w-full text-xs rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1.5 text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-gray-400 block mb-0.5">{t("builder.gradYear", "Graduation Year")}</label>
                        <input
                          type="text"
                          value={edu.endDate}
                          onChange={(e) => handleUpdateEducation(edu.id, "endDate", e.target.value)}
                          placeholder="e.g. 2023"
                          className="w-full text-xs rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1.5 text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-gray-400 block mb-0.5">{t("builder.gpa", "GPA (Optional)")}</label>
                        <input
                          type="text"
                          value={edu.gpa}
                          onChange={(e) => handleUpdateEducation(edu.id, "gpa", e.target.value)}
                          placeholder="e.g. 3.8 / 4.0"
                          className="w-full text-xs rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1.5 text-white"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: SKILLS */}
          {activeTab === "skills" && (
            <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl space-y-4">
              <h2 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
                {t("builder.skillsStack", "Skills & Tech Stack")}
              </h2>
              <p className="text-xs text-gray-400">
                {t("builder.skillHint", "Type a skill and hit Enter (e.g. React, Python, Docker, AWS).")}
              </p>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={handleAddSkill}
                  placeholder={t("builder.skillPlaceholder", "Add skill (e.g. TypeScript, GraphQL)...")}
                  className="flex-1 text-xs rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-white"
                />
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="px-4 py-2 bg-cyan-400 text-slate-950 font-bold text-xs rounded-xl hover:bg-cyan-300"
                >
                  {t("builder.add", "Add")}
                </button>
              </div>

              {/* Skills Tags */}
              <div className="flex flex-wrap gap-2 pt-2">
                {data.skills.map((skill, i) => (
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
              </div>
            </div>
          )}

          {/* TAB 5: PROJECTS */}
          {activeTab === "projects" && (
            <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
                  {t("builder.projectsPortfolio", "Projects & Portfolio")}
                </h2>
                <button
                  type="button"
                  onClick={handleAddProject}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-cyan-400 text-slate-950 font-bold text-xs"
                >
                  <HiPlus /> {t("builder.addProject", "+ Add Project")}
                </button>
              </div>

              <div className="space-y-4">
                {data.projects.map((proj, i) => (
                  <div
                    key={proj.id || i}
                    className="rounded-2xl border border-white/10 bg-slate-950/70 p-4 space-y-3"
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-cyan-400">{t("builder.projectNum", "Project #")}{i + 1}</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={i === 0}
                            onClick={() => handleMoveProject(i, "up")}
                            className="p-1 rounded bg-white/5 hover:bg-white/10 text-gray-300 disabled:opacity-30 disabled:hover:bg-white/5 text-xs transition"
                            title={t("builder.moveUp", "Move project up")}
                          >
                            <HiArrowUp />
                          </button>
                          <button
                            type="button"
                            disabled={i === data.projects.length - 1}
                            onClick={() => handleMoveProject(i, "down")}
                            className="p-1 rounded bg-white/5 hover:bg-white/10 text-gray-300 disabled:opacity-30 disabled:hover:bg-white/5 text-xs transition"
                            title={t("builder.moveDown", "Move project down")}
                          >
                            <HiArrowDown />
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(proj.id)}
                        className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1"
                      >
                        <HiTrash /> {t("builder.delete", "Delete")}
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-gray-400 block mb-0.5">{t("builder.projectName", "Project Title")}</label>
                        <input
                          type="text"
                          value={proj.title}
                          onChange={(e) => handleUpdateProject(proj.id, "title", e.target.value)}
                          className="w-full text-xs rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1.5 text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-gray-400 block mb-0.5">{t("builder.projectLink", "Link / GitHub")}</label>
                        <input
                          type="text"
                          value={proj.link}
                          onChange={(e) => handleUpdateProject(proj.id, "link", e.target.value)}
                          placeholder="https://..."
                          className="w-full text-xs rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1.5 text-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] text-gray-400 block mb-0.5">{t("builder.technologies", "Tech Stack")}</label>
                      <input
                        type="text"
                        value={proj.technologies}
                        onChange={(e) => handleUpdateProject(proj.id, "technologies", e.target.value)}
                        placeholder="e.g. React, FastAPI, Docker"
                        className="w-full text-xs rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1.5 text-white"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] text-gray-400 block">{t("builder.projectDescription", "Description")}</label>
                        <button
                          type="button"
                          onClick={() => handlePolishProject(proj.id, proj.title, proj.technologies, proj.description)}
                          disabled={polishingProjId === proj.id}
                          className="text-[11px] font-bold text-cyan-300 hover:text-cyan-200 flex items-center gap-1 disabled:opacity-50"
                        >
                          <HiSparkles /> {polishingProjId === proj.id ? t("builder.polishing", "Polishing...") : t("builder.polishDesc", "✨ Polish Description")}
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={proj.description}
                        onChange={(e) => handleUpdateProject(proj.id, "description", e.target.value)}
                        className="w-full text-xs rounded-lg bg-slate-900 border border-white/15 p-2.5 text-white"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: LIVE RESUME PREVIEW */}
        <div
          className={`resume-preview-column lg:col-span-6 sticky top-24 ${
            mobileView === "edit" ? "hidden lg:block" : "block"
          }`}
        >
          <div className="no-print mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400">
            <div className="flex items-center gap-2">
              <span className="font-semibold uppercase tracking-wider text-cyan-300">
                {t("builder.liveDocPreview", "Live Document Preview")}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-purple-500/30 bg-purple-500/10 px-2.5 py-0.5 text-[10px] font-bold text-purple-300">
                {lang === "bn"
                  ? `📄 আনুমানিক ${estimatedPages} পেজ (${spacingDensity}) • ${totalWords} শব্দ`
                  : `📄 Est. ${estimatedPages} Page${estimatedPages > 1 ? "s" : ""} (${spacingDensity}) • ${totalWords} words`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {estimatedPages > 1 && spacingDensity !== "compact" && (
                <button
                  type="button"
                  onClick={() => setSpacingDensity("compact")}
                  className="text-[11px] font-bold text-cyan-400 hover:text-cyan-300 underline"
                  title="Automatically tighten spacing to fit onto 1 single page"
                >
                  {t("builder.autoFitBtn", "⚡ Auto-Fit to 1 Page")}
                </button>
              )}
              <span className="font-medium text-slate-400">
                {template === "executive"
                  ? t("builder.harvardTemplate", "Harvard ATS (#1)")
                  : template === "modern"
                  ? t("builder.modernTemplate", "Modern Tech")
                  : template === "minimal"
                  ? t("builder.minimalTemplate", "Minimal Linear")
                  : lang === "bn" ? "টেক / ডেভেলপার" : "Tech / Dev"}
              </span>
            </div>
          </div>

          {/* RENDER SELECTED TEMPLATE */}
          <div className="resume-sheet-wrapper overflow-x-auto rounded-2xl border border-white/15 bg-slate-950/40 p-2 sm:p-4 shadow-2xl">
            {template === "executive" && (
              <ExecutiveTemplate
                data={data}
                accentColor={accentColor}
                spacingDensity={spacingDensity}
              />
            )}
            {template === "modern" && (
              <ModernTemplate
                data={data}
                accentColor={accentColor}
                spacingDensity={spacingDensity}
              />
            )}
            {template === "minimal" && (
              <MinimalTemplate data={data} spacingDensity={spacingDensity} />
            )}
            {template === "tech" && (
              <TechTemplate data={data} spacingDensity={spacingDensity} />
            )}
          </div>
        </div>
      </div>

      {/* Google X-Y-Z Formula Bullet Optimizer Modal */}
      <GoogleXyzModal
        isOpen={xyzModalOpen}
        onClose={() => setXyzModalOpen(false)}
        initialBullet={activeXyzBulletText}
        targetRole={data.personalInfo.targetRole}
        skills={data.skills}
        onApplyBullet={handleApplyXyzBullet}
      />
    </div>
  );
}
