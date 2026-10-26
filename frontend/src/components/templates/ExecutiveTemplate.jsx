import React from "react";

/**
 * Executive Classic / Harvard ATS Template
 * The #1 highest scoring template for strict ATS parsers (Workday, Taleo, Greenhouse, Lever).
 * Uses a 100% linear single-column layout, classic high-legibility typography,
 * standard section dividers, and semantic bulleted lists.
 */
export default function ExecutiveTemplate({
  data,
  spacingDensity = "balanced",
  accentColor = "#0f172a",
}) {
  const { personalInfo, experience, education, skills, projects, certifications } = data;

  // Spacing presets for 1-Page vs 2-Page Fit Optimizer
  const densityStyles = {
    compact: {
      padding: "p-6 sm:p-7",
      sectionMargin: "mt-2.5",
      headerMargin: "mb-2",
      bulletSpace: "space-y-0.5",
      lineHeight: "leading-snug",
      textSize: "text-[11px]",
      headingSize: "text-xs",
      nameSize: "text-2xl",
    },
    balanced: {
      padding: "p-8 sm:p-9",
      sectionMargin: "mt-4",
      headerMargin: "mb-3",
      bulletSpace: "space-y-1",
      lineHeight: "leading-normal",
      textSize: "text-xs",
      headingSize: "text-sm",
      nameSize: "text-3xl",
    },
    spacious: {
      padding: "p-10",
      sectionMargin: "mt-5",
      headerMargin: "mb-4",
      bulletSpace: "space-y-1.5",
      lineHeight: "leading-relaxed",
      textSize: "text-[13px]",
      headingSize: "text-sm",
      nameSize: "text-4xl",
    },
  }[spacingDensity] || {
    padding: "p-8",
    sectionMargin: "mt-4",
    headerMargin: "mb-3",
    bulletSpace: "space-y-1",
    lineHeight: "leading-normal",
    textSize: "text-xs",
    headingSize: "text-sm",
    nameSize: "text-3xl",
  };

  return (
    <div
      className={`resume-sheet executive-template font-serif text-slate-900 bg-white ${densityStyles.padding} max-w-[800px] mx-auto shadow-lg min-h-[1050px] transition-all`}
      style={{ color: "#0f172a" }}
    >
      {/* HEADER SECTION (Classic Centered Harvard Style) */}
      <header className={`text-center ${densityStyles.headerMargin}`}>
        <h1
          className={`${densityStyles.nameSize} font-bold tracking-tight uppercase`}
          style={{ letterSpacing: "0.03em" }}
        >
          {personalInfo.fullName || "Your Full Name"}
        </h1>

        {personalInfo.targetRole && (
          <p className="text-xs uppercase tracking-widest font-sans font-semibold text-slate-700 mt-1">
            {personalInfo.targetRole}
          </p>
        )}

        {/* Contact Strip separated by dots */}
        <div className="flex flex-wrap justify-center items-center gap-x-2 gap-y-0.5 text-xs text-slate-700 mt-2 font-sans">
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.phone && (
            <>
              <span className="text-slate-400">•</span>
              <span>{personalInfo.phone}</span>
            </>
          )}
          {personalInfo.email && (
            <>
              <span className="text-slate-400">•</span>
              <a href={`mailto:${personalInfo.email}`} className="text-slate-900 underline">
                {personalInfo.email}
              </a>
            </>
          )}
          {personalInfo.linkedin && (
            <>
              <span className="text-slate-400">•</span>
              <a
                href={`https://${personalInfo.linkedin.replace(/^https?:\/\//, "")}`}
                target="_blank"
                rel="noreferrer"
                className="text-slate-900"
              >
                {personalInfo.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, "linkedin.com/in/")}
              </a>
            </>
          )}
          {personalInfo.github && (
            <>
              <span className="text-slate-400">•</span>
              <a
                href={`https://${personalInfo.github.replace(/^https?:\/\//, "")}`}
                target="_blank"
                rel="noreferrer"
                className="text-slate-900"
              >
                {personalInfo.github.replace(/^https?:\/\/(www\.)?github\.com\//, "github.com/")}
              </a>
            </>
          )}
          {personalInfo.portfolio && (
            <>
              <span className="text-slate-400">•</span>
              <span>{personalInfo.portfolio.replace(/^https?:\/\//, "")}</span>
            </>
          )}
        </div>
      </header>

      {/* PROFESSIONAL SUMMARY */}
      {personalInfo.summary && (
        <section className={`resume-section ${densityStyles.sectionMargin}`}>
          <h2
            className={`${densityStyles.headingSize} font-bold uppercase tracking-wider border-b-2 border-slate-900 pb-0.5 mb-1.5`}
            style={{ borderColor: accentColor !== "#0f172a" ? accentColor : "#0f172a" }}
          >
            Professional Summary
          </h2>
          <p
            className={`${densityStyles.textSize} ${densityStyles.lineHeight} text-slate-800 text-justify`}
          >
            {personalInfo.summary}
          </p>
        </section>
      )}

      {/* CORE COMPETENCIES & TECHNICAL SKILLS */}
      {skills && skills.length > 0 && (
        <section className={`resume-section ${densityStyles.sectionMargin}`}>
          <h2
            className={`${densityStyles.headingSize} font-bold uppercase tracking-wider border-b-2 border-slate-900 pb-0.5 mb-1.5`}
            style={{ borderColor: accentColor !== "#0f172a" ? accentColor : "#0f172a" }}
          >
            Core Competencies & Technical Skills
          </h2>
          <div className={`${densityStyles.textSize} ${densityStyles.lineHeight} text-slate-800`}>
            <p className="font-sans">
              <span className="font-bold font-serif">Proficiencies: </span>
              {skills.join(" • ")}
            </p>
          </div>
        </section>
      )}

      {/* PROFESSIONAL EXPERIENCE */}
      {experience && experience.length > 0 && (
        <section className={`resume-section ${densityStyles.sectionMargin}`}>
          <h2
            className={`${densityStyles.headingSize} font-bold uppercase tracking-wider border-b-2 border-slate-900 pb-0.5 mb-2`}
            style={{ borderColor: accentColor !== "#0f172a" ? accentColor : "#0f172a" }}
          >
            Professional Experience
          </h2>
          <div className="space-y-3">
            {experience.map((exp, i) => (
              <div key={exp.id || i} className="resume-entry">
                {/* Role Header (Title, Company, Location, Date) */}
                <div className="flex flex-wrap justify-between items-baseline font-sans text-xs">
                  <div>
                    <span className="font-bold text-slate-950 font-serif text-[13px]">
                      {exp.position || "Position Title"}
                    </span>
                    {exp.company && (
                      <span className="text-slate-800 font-semibold italic">
                        {" "}
                        — {exp.company}
                      </span>
                    )}
                  </div>
                  <div className="text-right text-slate-600 font-medium text-[11px]">
                    {exp.location && <span>{exp.location} | </span>}
                    <span>
                      {exp.startDate || "Start"} – {exp.endDate || "Present"}
                    </span>
                  </div>
                </div>

                {/* Experience Bullet Points */}
                {exp.description && (
                  <ul
                    className={`list-disc list-outside ml-4 mt-1.5 ${densityStyles.bulletSpace} ${densityStyles.textSize} ${densityStyles.lineHeight} text-slate-800`}
                  >
                    {exp.description
                      .split("\n")
                      .filter((line) => line.trim().length > 0)
                      .map((bullet, idx) => (
                        <li key={idx} className="pl-0.5">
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

      {/* NOTABLE PROJECTS */}
      {projects && projects.length > 0 && (
        <section className={`resume-section ${densityStyles.sectionMargin}`}>
          <h2
            className={`${densityStyles.headingSize} font-bold uppercase tracking-wider border-b-2 border-slate-900 pb-0.5 mb-2`}
            style={{ borderColor: accentColor !== "#0f172a" ? accentColor : "#0f172a" }}
          >
            Key Projects & Systems
          </h2>
          <div className="space-y-2.5">
            {projects.map((proj, i) => (
              <div key={proj.id || i} className="resume-entry">
                <div className="flex flex-wrap justify-between items-baseline font-sans text-xs">
                  <div>
                    <span className="font-bold text-slate-950 font-serif text-[13px]">
                      {proj.title}
                    </span>
                    {proj.technologies && (
                      <span className="text-slate-600 italic">
                        {" "}
                        ({proj.technologies})
                      </span>
                    )}
                  </div>
                  {proj.link && (
                    <a
                      href={proj.link}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-slate-600 underline font-sans"
                    >
                      {proj.link.replace(/^https?:\/\//, "")}
                    </a>
                  )}
                </div>
                {proj.description && (
                  <p
                    className={`${densityStyles.textSize} ${densityStyles.lineHeight} text-slate-800 mt-1 pl-1`}
                  >
                    {proj.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* EDUCATION */}
      {education && education.length > 0 && (
        <section className={`resume-section ${densityStyles.sectionMargin}`}>
          <h2
            className={`${densityStyles.headingSize} font-bold uppercase tracking-wider border-b-2 border-slate-900 pb-0.5 mb-2`}
            style={{ borderColor: accentColor !== "#0f172a" ? accentColor : "#0f172a" }}
          >
            Education & Academic Background
          </h2>
          <div className="space-y-2">
            {education.map((edu, i) => (
              <div key={edu.id || i} className="resume-entry">
                <div className="flex flex-wrap justify-between items-baseline font-sans text-xs">
                  <div>
                    <span className="font-bold text-slate-950 font-serif text-[13px]">
                      {edu.institution || "University Name"}
                    </span>
                    {edu.degree && (
                      <span className="text-slate-800">
                        {" "}
                        — {edu.degree}
                        {edu.field ? ` in ${edu.field}` : ""}
                      </span>
                    )}
                  </div>
                  <div className="text-right text-slate-600 font-medium text-[11px]">
                    {edu.location && <span>{edu.location} | </span>}
                    <span>
                      {edu.startDate ? `${edu.startDate} – ` : ""}
                      {edu.endDate || "Graduation Year"}
                    </span>
                  </div>
                </div>
                {edu.gpa && (
                  <p className="text-[11px] text-slate-600 mt-0.5 font-sans">
                    Academic Standing / GPA: {edu.gpa}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CERTIFICATIONS & CREDENTIALS */}
      {certifications && certifications.length > 0 && (
        <section className={`resume-section ${densityStyles.sectionMargin}`}>
          <h2
            className={`${densityStyles.headingSize} font-bold uppercase tracking-wider border-b-2 border-slate-900 pb-0.5 mb-2`}
            style={{ borderColor: accentColor !== "#0f172a" ? accentColor : "#0f172a" }}
          >
            Certifications & Professional Credentials
          </h2>
          <div className="space-y-1.5">
            {certifications.map((cert, i) => (
              <div
                key={cert.id || i}
                className="resume-entry flex justify-between items-baseline font-sans text-xs"
              >
                <div>
                  <span className="font-bold text-slate-900 font-serif">{cert.name}</span>
                  {cert.issuer && <span className="text-slate-700"> — {cert.issuer}</span>}
                </div>
                {cert.date && <span className="text-[11px] text-slate-600">{cert.date}</span>}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}