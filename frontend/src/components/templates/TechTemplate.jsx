import React from "react";
import { FaGithub, FaLinkedin, FaTerminal } from "react-icons/fa";
import { HiMail, HiPhone, HiGlobeAlt } from "react-icons/hi";

export default function TechTemplate({ data, spacingDensity = "balanced" }) {
  const { personalInfo, experience, education, skills, projects, certifications } = data;

  const density = {
    compact: {
      padding: "p-6",
      sectionMargin: "mt-2.5",
      bulletSpace: "space-y-0.5",
      lineHeight: "leading-snug",
      textSize: "text-[11px]",
    },
    balanced: {
      padding: "p-8",
      sectionMargin: "mt-4",
      bulletSpace: "space-y-1",
      lineHeight: "leading-relaxed",
      textSize: "text-xs",
    },
    spacious: {
      padding: "p-10",
      sectionMargin: "mt-5",
      bulletSpace: "space-y-1.5",
      lineHeight: "leading-loose",
      textSize: "text-[13px]",
    },
  }[spacingDensity] || {
    padding: "p-8",
    sectionMargin: "mt-4",
    bulletSpace: "space-y-1",
    lineHeight: "leading-relaxed",
    textSize: "text-xs",
  };

  return (
    <div
      className={`resume-sheet tech-template font-mono text-slate-800 bg-white ${density.padding} max-w-[800px] mx-auto shadow-lg min-h-[1050px] transition-all`}
    >
      {/* Header */}
      <div className="border-b-2 border-emerald-600 pb-4">
        <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs uppercase tracking-wider mb-1">
          <FaTerminal /> Software Engineer Profile
        </div>
        <h1 className="text-3xl font-black text-slate-900 font-sans tracking-tight">
          {personalInfo.fullName || "Your Full Name"}
        </h1>
        {personalInfo.targetRole && (
          <p className="text-sm font-semibold text-emerald-700 mt-0.5 font-sans">
            &gt; {personalInfo.targetRole}
          </p>
        )}

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 mt-3 font-mono">
          {personalInfo.email && (
            <span className="flex items-center gap-1">
              <HiMail className="text-emerald-600" /> {personalInfo.email}
            </span>
          )}
          {personalInfo.phone && (
            <span className="flex items-center gap-1">
              <HiPhone className="text-emerald-600" /> {personalInfo.phone}
            </span>
          )}
          {personalInfo.github && (
            <span className="flex items-center gap-1">
              <FaGithub className="text-emerald-600" /> {personalInfo.github}
            </span>
          )}
          {personalInfo.linkedin && (
            <span className="flex items-center gap-1">
              <FaLinkedin className="text-emerald-600" /> {personalInfo.linkedin}
            </span>
          )}
          {personalInfo.portfolio && (
            <span className="flex items-center gap-1">
              <HiGlobeAlt className="text-emerald-600" /> {personalInfo.portfolio}
            </span>
          )}
        </div>
      </div>

      {/* Summary */}
      {personalInfo.summary && (
        <section className="resume-section mt-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded inline-block">
            // Professional Summary
          </h2>
          <p className="text-xs font-sans text-slate-700 mt-1.5 leading-relaxed">
            {personalInfo.summary}
          </p>
        </section>
      )}

      {/* Tech Stack & Skills First for Tech Resumes */}
      {skills && skills.length > 0 && (
        <section className="resume-section mt-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded inline-block mb-1.5">
            // Tech Stack & Tooling
          </h2>
          <div className="flex flex-wrap gap-1.5 font-sans">
            {skills.map((skill, i) => (
              <span
                key={i}
                className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900 text-emerald-300 font-semibold"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Experience */}
      {experience && experience.length > 0 && (
        <section className="resume-section mt-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded inline-block mb-2">
            // Work Experience
          </h2>
          <div className="space-y-4">
            {experience.map((exp, i) => (
              <div key={i} className="resume-entry text-xs font-sans">
                <div className="flex justify-between items-baseline font-mono">
                  <span className="font-bold text-slate-900 text-sm">{exp.jobTitle}</span>
                  <span className="text-slate-500 text-xs">
                    [{exp.startDate} - {exp.current ? "Present" : exp.endDate}]
                  </span>
                </div>
                <div className="text-emerald-700 font-semibold font-mono text-[11px]">
                  @{exp.company} {exp.location && `(${exp.location})`}
                </div>
                {exp.description && (
                  <ul className="mt-2 space-y-1 text-slate-700 font-sans leading-relaxed text-xs pl-4 list-disc marker:text-emerald-600">
                    {exp.description
                      .split("\n")
                      .map((line) => line.trim())
                      .filter(Boolean)
                      .map((bullet, bIdx) => (
                        <li key={bIdx} className="pl-0.5">
                          {bullet.replace(/^[\s•\-*]+\s*/, "")}
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {projects && projects.length > 0 && (
        <section className="resume-section mt-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded inline-block mb-2">
            // Featured Projects & Code
          </h2>
          <div className="space-y-3 font-sans">
            {projects.map((proj, i) => (
              <div key={i} className="resume-entry text-xs">
                <div className="flex justify-between items-baseline font-mono font-bold text-slate-900">
                  <span>{proj.title}</span>
                  {proj.link && (
                    <span className="text-[11px] text-emerald-700 underline font-normal">
                      {proj.link}
                    </span>
                  )}
                </div>
                {proj.technologies && (
                  <div className="text-[11px] font-mono text-slate-600 mt-0.5">
                    Stack: [{proj.technologies}]
                  </div>
                )}
                <p className="text-slate-700 mt-1 leading-relaxed">{proj.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education & Certifications */}
      <div className="resume-section grid grid-cols-2 gap-4 mt-4 pt-2 border-t border-slate-200">
        {education && education.length > 0 && (
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1 font-mono">
              // Education
            </h2>
            {education.map((edu, i) => (
              <div key={i} className="text-xs font-sans mb-1.5">
                <span className="font-bold text-slate-900">{edu.degree}</span>
                <div className="text-slate-600 text-[11px]">
                  {edu.institution} ({edu.startDate} - {edu.endDate})
                </div>
              </div>
            ))}
          </div>
        )}

        {certifications && certifications.length > 0 && (
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1 font-mono">
              // Certifications
            </h2>
            <ul className="text-xs font-sans space-y-1 text-slate-700">
              {certifications.map((c, i) => (
                <li key={i}>
                  • <span className="font-semibold">{c.name}</span>
                  {c.issuer && <span className="text-slate-500"> ({c.issuer})</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
