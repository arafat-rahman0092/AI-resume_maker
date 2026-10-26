import React from "react";

export default function MinimalTemplate({ data, spacingDensity = "balanced" }) {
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
      className={`resume-sheet minimal-template font-serif text-slate-900 bg-white ${density.padding} max-w-[800px] mx-auto shadow-lg min-h-[1050px] transition-all`}
    >
      {/* Header */}
      <div className="text-center border-b border-slate-900 pb-4">
        <h1 className="text-2xl font-bold tracking-wider uppercase text-slate-950">
          {personalInfo.fullName || "Your Full Name"}
        </h1>
        {personalInfo.targetRole && (
          <p className="text-xs uppercase tracking-widest text-slate-600 mt-1">
            {personalInfo.targetRole}
          </p>
        )}
        <div className="text-xs text-slate-700 mt-2 space-x-2">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>• {personalInfo.phone}</span>}
          {personalInfo.location && <span>• {personalInfo.location}</span>}
          {personalInfo.linkedin && <span>• {personalInfo.linkedin}</span>}
          {personalInfo.github && <span>• {personalInfo.github}</span>}
          {personalInfo.portfolio && <span>• {personalInfo.portfolio}</span>}
        </div>
      </div>

      {/* Summary */}
      {personalInfo.summary && (
        <section className="resume-section mt-4">
          <h2 className="text-xs font-bold uppercase tracking-wider border-b border-slate-300 pb-0.5 mb-1.5 font-sans">
            Professional Summary
          </h2>
          <p className="text-xs leading-relaxed text-slate-800 text-justify">
            {personalInfo.summary}
          </p>
        </section>
      )}

      {/* Skills */}
      {skills && skills.length > 0 && (
        <section className="resume-section mt-4">
          <h2 className="text-xs font-bold uppercase tracking-wider border-b border-slate-300 pb-0.5 mb-1.5 font-sans">
            Areas of Expertise & Skills
          </h2>
          <p className="text-xs leading-relaxed text-slate-800">
            {skills.join(" • ")}
          </p>
        </section>
      )}

      {/* Experience */}
      {experience && experience.length > 0 && (
        <section className="resume-section mt-4">
          <h2 className="text-xs font-bold uppercase tracking-wider border-b border-slate-300 pb-0.5 mb-2 font-sans">
            Professional Experience
          </h2>
          <div className="space-y-3.5">
            {experience.map((exp, i) => (
              <div key={i} className="resume-entry text-xs">
                <div className="flex justify-between font-bold text-slate-950">
                  <span>
                    {exp.jobTitle}, <span className="font-semibold italic">{exp.company}</span>
                  </span>
                  <span className="font-normal text-slate-600 font-sans">
                    {exp.startDate} – {exp.current ? "Present" : exp.endDate}
                  </span>
                </div>
                {exp.location && (
                  <div className="text-[11px] text-slate-500 italic">{exp.location}</div>
                )}
                {exp.description && (
                  <ul className="mt-1.5 space-y-1 text-slate-800 leading-relaxed text-xs pl-4 list-disc marker:text-slate-500">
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
          <h2 className="text-xs font-bold uppercase tracking-wider border-b border-slate-300 pb-0.5 mb-2 font-sans">
            Technical Projects
          </h2>
          <div className="space-y-2.5">
            {projects.map((proj, i) => (
              <div key={i} className="resume-entry text-xs">
                <div className="flex justify-between font-bold text-slate-900">
                  <span>{proj.title}</span>
                  {proj.link && <span className="text-[11px] font-normal underline">{proj.link}</span>}
                </div>
                {proj.technologies && (
                  <div className="text-[11px] text-slate-600 italic">Tools: {proj.technologies}</div>
                )}
                <p className="text-slate-800 mt-0.5 leading-relaxed">{proj.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {education && education.length > 0 && (
        <section className="resume-section mt-4">
          <h2 className="text-xs font-bold uppercase tracking-wider border-b border-slate-300 pb-0.5 mb-2 font-sans">
            Education
          </h2>
          <div className="space-y-2">
            {education.map((edu, i) => (
              <div key={i} className="resume-entry text-xs flex justify-between items-baseline">
                <div>
                  <span className="font-bold text-slate-900">{edu.degree}</span>
                  {edu.fieldOfStudy && <span> in {edu.fieldOfStudy}</span>}
                  <span className="text-slate-700 italic"> — {edu.institution}</span>
                </div>
                <div className="text-slate-600 font-sans text-[11px]">
                  {edu.startDate} – {edu.endDate}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Certifications */}
      {certifications && certifications.length > 0 && (
        <section className="resume-section mt-4">
          <h2 className="text-xs font-bold uppercase tracking-wider border-b border-slate-300 pb-0.5 mb-1.5 font-sans">
            Certifications
          </h2>
          <p className="text-xs text-slate-800 leading-relaxed">
            {certifications.map((c) => `${c.name}${c.issuer ? ` (${c.issuer})` : ""}`).join(" • ")}
          </p>
        </section>
      )}
    </div>
  );
}
