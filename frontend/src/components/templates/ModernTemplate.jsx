import React from "react";
import { HiMail, HiPhone, HiGlobeAlt } from "react-icons/hi";
import { FaLinkedin, FaGithub } from "react-icons/fa";

export default function ModernTemplate({ data, accentColor = "#0284c7" }) {
  const { personalInfo, experience, education, skills, projects, certifications } = data;

  return (
    <div className="resume-sheet modern-template font-sans text-slate-800 bg-white p-8 max-w-[800px] mx-auto shadow-lg min-h-[1050px]">
      {/* Header */}
      <header className="border-b-2 pb-6" style={{ borderColor: accentColor }}>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">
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
        <section className="resume-section mt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: accentColor }}>
            Professional Summary
          </h2>
          <p className="text-xs text-slate-700 leading-relaxed text-justify">
            {personalInfo.summary}
          </p>
        </section>
      )}

      {/* Skills */}
      {skills && skills.length > 0 && (
        <section className="resume-section mt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: accentColor }}>
            Core Competencies & Skills
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {skills.map((skill, i) => (
              <span
                key={i}
                className="text-xs px-2.5 py-0.5 rounded font-medium bg-slate-100 text-slate-800 border border-slate-200"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Experience */}
      {experience && experience.length > 0 && (
        <section className="resume-section mt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: accentColor }}>
            Work Experience
          </h2>
          <div className="space-y-4">
            {experience.map((exp, i) => (
              <div key={i} className="resume-entry text-xs">
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-slate-900 text-sm">{exp.jobTitle}</span>
                  <span className="text-slate-500 font-medium">
                    {exp.startDate} - {exp.current ? "Present" : exp.endDate}
                  </span>
                </div>
                <div className="flex justify-between text-slate-700 font-medium italic mt-0.5">
                  <span>{exp.company}</span>
                  {exp.location && <span>{exp.location}</span>}
                </div>
                {exp.description && (
                  <ul className="mt-2 space-y-1 text-slate-700 leading-relaxed text-xs pl-4 list-disc marker:text-slate-400">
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
        <section className="resume-section mt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: accentColor }}>
            Key Projects
          </h2>
          <div className="space-y-3">
            {projects.map((proj, i) => (
              <div key={i} className="resume-entry text-xs">
                <div className="flex justify-between items-baseline font-bold text-slate-900">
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
                <p className="text-slate-600 mt-1 leading-relaxed">{proj.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {education && education.length > 0 && (
        <section className="resume-section mt-5">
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
        <section className="resume-section mt-5">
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
