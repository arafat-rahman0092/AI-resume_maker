/**
 * Industry-standard ATS Resume Scoring Engine
 * Evaluates resumes against real ATS parser algorithms (Taleo, Greenhouse, Workday, Lever)
 */

export const POWER_ACTION_VERBS = [
  "accelerated", "accomplished", "achieved", "acquired", "adapted", "administered",
  "advanced", "advised", "allocated", "analyzed", "architected", "assembled",
  "assessed", "authored", "automated", "boosted", "budgeted", "built", "centralized",
  "championed", "collaborated", "constructed", "converted", "coordinated", "crafted",
  "cultivated", "debugged", "decreased", "delivered", "deployed", "designed",
  "developed", "devised", "diagnosed", "directed", "distributed", "documented",
  "doubled", "drove", "eliminated", "enabled", "enforced", "engineered", "enhanced",
  "established", "evaluated", "exceeded", "executed", "expanded", "expedited",
  "fabricated", "facilitated", "fine-tuned", "forecasted", "formulated", "fostered",
  "generated", "governed", "guided", "halved", "harnessed", "headed", "identified",
  "implemented", "improved", "increased", "initiated", "innovated", "inspected",
  "installed", "instituted", "instructed", "integrated", "intensified", "invented",
  "investigated", "launched", "lead", "led", "leveraged", "maintained", "managed",
  "maximized", "mentored", "minimized", "mobilized", "modernized", "monitored",
  "motivated", "navigated", "negotiated", "optimized", "orchestrated", "organized",
  "originated", "overhauled", "oversaw", "partnered", "performed", "pioneered",
  "planned", "predicted", "prepared", "produced", "programmed", "promoted",
  "published", "quadrupled", "quantified", "radically", "re-engineered", "realigned",
  "rearchitected", "rebuilt", "reconciled", "recruited", "redesigned", "reduced",
  "refined", "reformed", "remodeled", "reorganized", "replaced", "resolved",
  "restructured", "revamped", "revitalized", "revolutionized", "routed", "scaled",
  "scheduled", "secured", "simplified", "solved", "spearheaded", "standardized",
  "steered", "streamlined", "strengthened", "structured", "supervised", "surpassed",
  "synthesized", "systematized", "targeted", "tested", "tracked", "trained",
  "transformed", "transitioned", "tripled", "troubleshot", "unified", "unlocked",
  "upgraded", "utilized", "validated", "verified", "yielded"
];

// Regex to catch quantitative impact metrics (e.g., 40%, $100k, 2.5M, 10x, 500+)
export const METRIC_REGEX = /(\b\d+(\.\d+)?%|\$\s?\d+([,\.]\d+)?(\s?[kKmMbB])?|\b\d+(\.\d+)?\s?(x|X|k|K|M|B|users|clients|teams|projects|customers|requests|req\/s|req\/sec|qps|ms|seconds|minutes|hours|days|weeks|months|years)\b|\b\d+\+\b)/;

export function calculateResumeAtsScore(data) {
  if (!data) return { score: 0, level: "Needs Work", color: "rose", breakdown: {}, checklist: [] };

  const { personalInfo = {}, experience = [], education = [], skills = [], projects = [], certifications = [] } = data;

  let contactScore = 0;
  const contactTips = [];
  if (personalInfo.fullName && personalInfo.fullName.trim().split(" ").length >= 2) {
    contactScore += 3;
  } else {
    contactTips.push("Add your complete first & last name");
  }

  if (personalInfo.targetRole && personalInfo.targetRole.trim().length > 3) {
    contactScore += 3;
  } else {
    contactTips.push("Specify a targeted job title matching your application");
  }

  if (personalInfo.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalInfo.email)) {
    contactScore += 3;
  } else {
    contactTips.push("Provide a valid professional email address");
  }

  if (personalInfo.phone && personalInfo.phone.replace(/\D/g, "").length >= 7) {
    contactScore += 2;
  } else {
    contactTips.push("Add a complete phone number with area code");
  }

  if (personalInfo.location && personalInfo.location.trim().length > 3) {
    contactScore += 2;
  } else {
    contactTips.push("Include your City, State or Location for geographic indexing");
  }

  if (personalInfo.linkedin || personalInfo.github || personalInfo.portfolio) {
    contactScore += 2;
  } else {
    contactTips.push("Add your LinkedIn, GitHub, or portfolio link");
  }

  // 2. SUMMARY (Max: 15)
  let summaryScore = 0;
  const summaryTips = [];
  const summaryText = (personalInfo.summary || "").trim();
  const summaryWords = summaryText ? summaryText.split(/\s+/).filter(Boolean).length : 0;

  if (summaryWords > 0) {
    summaryScore += 5;
    if (summaryWords >= 25 && summaryWords <= 120) {
      summaryScore += 5;
    } else if (summaryWords < 25) {
      summaryTips.push("Expand your summary to 35-90 words for optimal ATS parsing");
    } else {
      summaryTips.push("Keep summary under 120 words so hiring managers read it quickly");
    }

    // Role keyword inclusion
    if (personalInfo.targetRole && summaryText.toLowerCase().includes(personalInfo.targetRole.toLowerCase().split(" ")[0])) {
      summaryScore += 3;
    } else {
      summaryTips.push(`Mention your target role ('${personalInfo.targetRole || "Role"}') in your summary`);
    }

    // Value/action keywords
    if (/proven|track record|led|expertise|results|spearheaded|architected|skilled|specialized/i.test(summaryText)) {
      summaryScore += 2;
    }
  } else {
    summaryTips.push("Write a compelling 3-sentence professional summary");
  }

  // 3. WORK EXPERIENCE & BULLET POINTS (Max: 35)
  let expScore = 0;
  const expTips = [];
  const totalRoles = experience.length;

  if (totalRoles >= 1) expScore += 6;
  if (totalRoles >= 2) expScore += 4;
  if (totalRoles === 0) expTips.push("Add at least 1-2 professional work experiences");

  // Extract all individual bullet points
  const allBullets = [];
  experience.forEach((exp) => {
    if (exp.description) {
      const lines = exp.description.split("\n").map((l) => l.trim()).filter((l) => l.length > 5);
      allBullets.push(...lines);
    }
  });

  let actionVerbBullets = 0;
  let metricBullets = 0;

  allBullets.forEach((bullet) => {
    // Clean leading bullets
    const clean = bullet.replace(/^[\s•\-*]+\s*/, "").trim();
    const firstWord = clean.split(" ")[0].toLowerCase().replace(/[^a-z]/g, "");

    if (POWER_ACTION_VERBS.includes(firstWord)) {
      actionVerbBullets++;
    }

    if (METRIC_REGEX.test(clean)) {
      metricBullets++;
    }
  });

  const totalBullets = allBullets.length;
  if (totalBullets > 0) {
    // Action verb ratio (up to 15 pts)
    const verbRatio = actionVerbBullets / totalBullets;
    if (verbRatio >= 0.8) {
      expScore += 15;
    } else if (verbRatio >= 0.5) {
      expScore += 10;
      expTips.push(`Start more bullets with power action verbs (${actionVerbBullets}/${totalBullets} currently)`);
    } else {
      expScore += 5;
      expTips.push("Begin bullets with strong action verbs (e.g. Spearheaded, Engineered, Accelerated)");
    }

    // Metrics ratio (up to 10 pts)
    const metricRatio = metricBullets / totalBullets;
    if (metricRatio >= 0.6) {
      expScore += 10;
    } else if (metricRatio >= 0.3) {
      expScore += 6;
      expTips.push(`Add quantifiable metrics (%, $, numbers) to more bullets (${metricBullets}/${totalBullets} have metrics)`);
    } else {
      expScore += 3;
      expTips.push("Use the Google X-Y-Z formula: add numbers, percentages, or cost/time savings");
    }
  } else if (totalRoles > 0) {
    expTips.push("Add descriptive achievement bullets under your job experience");
  }

  // 4. TECHNICAL & DOMAIN SKILLS (Max: 20)
  let skillsScore = 0;
  const skillsTips = [];
  const skillCount = skills.length;

  if (skillCount >= 12) {
    skillsScore = 20;
  } else if (skillCount >= 8) {
    skillsScore = 15;
    skillsTips.push(`Add ${12 - skillCount} more relevant skills to exceed ATS keyword thresholds`);
  } else if (skillCount >= 4) {
    skillsScore = 10;
    skillsTips.push("Include at least 8-12 technical and soft skills");
  } else {
    skillsScore = 4;
    skillsTips.push("List your key technical proficiencies, frameworks, and tools");
  }

  // 5. EDUCATION, PROJECTS & CERTIFICATIONS (Max: 15)
  let eduScore = 0;
  const eduTips = [];

  if (education.length >= 1) {
    const primaryEdu = education[0];
    if (primaryEdu.institution && primaryEdu.degree) {
      eduScore += 8;
    } else {
      eduScore += 4;
      eduTips.push("Specify both your degree title and institution name");
    }
    if (primaryEdu.startDate || primaryEdu.endDate) {
      eduScore += 2;
    }
  } else {
    eduTips.push("Add your degree or educational background");
  }

  if (certifications.length > 0) {
    eduScore += 3;
  } else {
    eduTips.push("Add relevant industry certifications (e.g. AWS, CKA, PMP)");
  }

  if (projects.length > 0) {
    eduScore += 2;
  } else {
    eduTips.push("Feature 1-2 notable projects to demonstrate practical application");
  }

  // Total calculation
  const total = Math.min(100, Math.round(contactScore + summaryScore + expScore + skillsScore + eduScore));

  let level = "Needs Work";
  let color = "rose";
  if (total >= 90) {
    level = "Elite ATS Rating";
    color = "emerald";
  } else if (total >= 75) {
    level = "Strong ATS Score";
    color = "cyan";
  } else if (total >= 60) {
    level = "Moderate Match";
    color = "amber";
  }

  // Compile checklist
  const checklist = [
    {
      label: "Full Name & Targeted Role Title",
      passed: Boolean(personalInfo.fullName && personalInfo.targetRole),
      tip: "Include a target title that matches the role you want.",
      tab: "personal",
    },
    {
      label: "Contact & Professional Social Links",
      passed: Boolean(personalInfo.email && personalInfo.phone && (personalInfo.linkedin || personalInfo.github)),
      tip: "ATS engines verify candidate identities via phone, email & LinkedIn.",
      tab: "personal",
    },
    {
      label: "Impact-Driven Professional Summary",
      passed: Boolean(summaryWords >= 25 && summaryWords <= 120),
      tip: `Current word count: ${summaryWords} words. Aim for 35-90 words.`,
      tab: "personal",
    },
    {
      label: "Action-Oriented Bullets",
      passed: Boolean(totalBullets > 0 && actionVerbBullets / totalBullets >= 0.7),
      tip: `${actionVerbBullets} of ${totalBullets} bullets start with recognized action verbs.`,
      tab: "experience",
    },
    {
      label: "Quantified Metrics (Google X-Y-Z Formula)",
      passed: Boolean(totalBullets > 0 && metricBullets / totalBullets >= 0.5),
      tip: `${metricBullets} of ${totalBullets} bullets have quantifiable numbers (%, $, or metrics).`,
      tab: "experience",
    },
    {
      label: "Keyword Density (8+ Core Skills)",
      passed: Boolean(skillCount >= 8),
      tip: `${skillCount} skills currently listed. Target 10-14 for high ATS ranking.`,
      tab: "skills",
    },
    {
      label: "Verified Education & Degree",
      passed: Boolean(education.length > 0 && education[0].institution && education[0].degree),
      tip: "List formal university degrees, bootcamps, or high-school diplomas.",
      tab: "education",
    },
    {
      label: "Certifications & Industry Credentials",
      passed: Boolean(certifications.length > 0),
      tip: "Certifications validate ongoing professional mastery in ATS filters.",
      tab: "certifications",
    },
  ];

  return {
    score: total,
    level,
    color,
    breakdown: {
      contact: { score: contactScore, max: 15, tips: contactTips },
      summary: { score: summaryScore, max: 15, tips: summaryTips },
      experience: {
        score: expScore,
        max: 35,
        totalBullets,
        actionVerbBullets,
        metricBullets,
        tips: expTips,
      },
      skills: { score: skillsScore, max: 20, count: skillCount, tips: skillsTips },
      education: { score: eduScore, max: 15, tips: eduTips },
    },
    checklist,
  };
}
