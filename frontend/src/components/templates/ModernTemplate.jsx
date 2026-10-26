import React from "react";
import { HiMail, HiPhone, HiGlobeAlt } from "react-icons/hi";
import { FaLinkedin, FaGithub } from "react-icons/fa";

export default function ModernTemplate({
  data,
  accentColor = "#0284c7",
  spacingDensity = "balanced",
}) {
  const { personalInfo, experience, education, skills, projects, certifications } = data;

  const density = {
    compact: {
      padding: "p-6",
      headerPad: "pb-3.5",
      sectionMargin: "mt-3",
      bulletSpace: "space-y-0.5",
      lineHeight: "leading-snug",
      textSize: "text-[11px]",
      nameSize: "text-2xl",
    },
    balanced: {
      padding: "p-8",
      headerPad: "pb-6",
      sectionMargin: "mt-5",
      bulletSpace: "space-y-1.5",
      lineHeight: "leading-relaxed",
      textSize: "text-xs",
      nameSize: "text-3xl",
    },
    spacious: {
      padding: "p-10",
      headerPad: "pb-7",
      sectionMargin: "mt-6",
      bulletSpace: "space-y-2",
      lineHeight: "leading-loose",
      textSize: "text-[13px]",
      nameSize: "text-4xl",
    },
  }[spacingDensity] || {
    padding: "p-8",
    headerPad: "pb-6",
    sectionMargin: "mt-5",
    bulletSpace: "space-y-1.5",
    lineHeight: "leading-relaxed",
    textSize: "text-xs",
    nameSize: "text-3xl",
  };

  return (
    <div
      className={`resume-sheet modern-template font-sans text-slate-800 bg-white ${density.padding} max-w-[800px] mx-auto shadow-lg min-h-[1050px] transition-all`}
    >
      {/* Header */}
      <header className={`border-b-2 ${density.headerPad}`} style={{ borderColor: accentColor }}>
        <h1 className={`${density.nameSize} font-black tracking-tight text-slate-900 uppercase`}>
          {personalInfo.fullName || "Your Full Name"}
        </h1>
        <p className="text-sm font-semibold tracking-wide uppercase mt-1" style={{ color: accentColor }}>
          {personalInfo.targetRole || "Target Professional Title"}
        </p>

        {/* Contact Links */}
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs text-slate-600">
          {personalInfo.email && (
            <span className="flex items-center gap-1">
              <HiMail className="text-slate-400" /> {personalInfo.email}
            </span>
          )}
          {personalInfo.phone && (
            <span className="flex items-center gap-1">
              <HiPhone className="text-slate-400" /> {personalInfo.phone}
            </span>
          )}
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.linkedin && (
            <span className="flex items-center gap-1">
              <FaLinkedin className="text-slate-400" /> {personalInfo.linkedin}
            </span>
          )}
          {personalInfo.github && (
            <span className="flex items-center gap-1">
              <FaGithub className="text-slate-400" /> {personalInfo.github}
            </span>
          )}
          {personalInfo.portfolio && (
            <span className="flex items-center gap-1">
              <HiGlobeAlt className="text-slate-400" /> {personalInfo.portfolio}
            </span>
          )}
        </div>
      </header>

      {/* Summary */}
      {personalInfo.summary && (
        <section className={`resume-section ${density.sectionMargin}`}>
          <h2 className="text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: accentColor }}>
            Professional Summary
          </h2>
          <p className={`${density.textSize} ${density.lineHeight} text-slate-700 text-justify`}>
            {personalInfo.summary}
          </p>
        </section>
      )}

      {/* Skills */}
      {skills && skills.length > 0 && (
        <section className={`resume-section ${density.sectionMargin}`}>
          <h2 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: accentColor }}>
            Core Competencies & Skills
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {skills.map((skill, i) => (
              <span
                key={i}
                className={`${density.textSize} px-2.5 py-0.5 rounded font-medium bg-slate-100 text-slate-800 border border-slate-200`}
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Experience */}
      {experience && experience.length > 0 && (
        <section className={`resume-section ${density.sectionMargin}`}>
          <h2 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: accentColor }}>
            Work Experience
          </h2>
          <div className="space-y-3.5">
            {experience.map((exp, i) => (
              <div key={i} className="resume-entry">
                <div className="flex justify-between items-baseline text-xs">
                  <span className="font-bold text-slate-900 text-sm">{exp.jobTitle}</span>
                  <span className="text-slate-500 font-medium">
                    {exp.startDate} - {exp.current ? "Present" : exp.endDate}
                  </span>
                </div>
                <div className="flex justify-between text-slate-700 font-medium italic mt-0.5 text-xs">
                  <span>{exp.company}</span>
                  {exp.location && <span>{exp.location}</span>}
                </div>
                {exp.description && (
                  <ul className={`mt-1.5 ${density.bulletSpace} text-slate-700 ${density.lineHeight} ${density.textSize} pl-4 list-disc marker:text-slate-400`}>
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
        <section className={`resume-section ${density.sectionMargin}`}>
          <h2 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: accentColor }}>
            Key Projects
          </h2>
          <div className="space-y-2.5">
            {projects.map((proj, i) => (
              <div key={i} className="resume-entry">
                <div className="flex justify-between items-baseline font-bold text-slate-900 text-xs">
                  <span>{proj.title}</span>
                  {proj.link && (
                    <span className="font-normal text-slate-500 underline text-[11px]">{proj.link}</span>
                  )}
                </div>
                {proj.technologies && (
                  <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                    Tech: {proj.technologies}
                  </p>
                )}
                <p className={`text-slate-600 mt-0.5 ${density.textSize} ${density.lineHeight}`}>{proj.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {education && education.length > 0 && (
        <section className={`resume-section ${density.sectionMargin}`}>
          <h2 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: accentColor }}>
            Education
          </h2>
          <div className="space-y-2">
            {education.map((edu, i) => (
              <div key={i} className="resume-entry text-xs flex justify-between items-baseline">
                <div>
                  <span className="font-bold text-slate-900">{edu.degree}</span>
                  {edu.fieldOfStudy && <span> in {edu.fieldOfStudy}</span>}
                  <div className="text-slate-600 italic">{edu.institution}</div>
                </div>
                <div className="text-right text-slate-500">
                  <div>
                    {edu.startDate} - {edu.endDate}
                  </div>
                  {edu.gpa && <div className="text-[11px]">GPA: {edu.gpa}</div>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Certifications */}
      {certifications && certifications.length > 0 && (
        <section className={`resume-section ${density.sectionMargin}`}>
          <h2 className="text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: accentColor }}>
            Certifications
          </h2>
          <ul className="text-xs space-y-1 text-slate-700 list-disc list-inside">
            {certifications.map((cert, i) => (
              <li key={i}>
                <span className="font-semibold text-slate-900">{cert.name}</span>
                {cert.issuer && <span> — {cert.issuer}</span>}
                {cert.date && <span className="text-slate-500"> ({cert.date})</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
