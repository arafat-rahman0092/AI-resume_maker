import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

const Footer = () => {
  const { lang, t } = useLanguage();

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Link className="brand" to="/">
            <span className="brand-icon">✦</span>
            <span className="brand-title">
              Resume<span className="text-cyan-400">AI</span>
            </span>
          </Link>
          <p>{t("footer.tagline")}</p>
        </div>

        <div>
          <h2>{t("footer.explore", "Explore")}</h2>
          <Link to="/jobs">{t("nav.jobs", "Live Jobs")}</Link>
          <Link to="/features">{t("nav.features", "Features")}</Link>
          <Link to="/about">{t("nav.about", "About")}</Link>
          <Link to="/contact">{t("nav.contact", "Contact")}</Link>
        </div>

        <div>
          <h2>{t("footer.tools", "Tools")}</h2>
          <Link to="/builder">{t("nav.builder", "AI Resume Builder")}</Link>
          <Link to="/interview">{t("nav.interview", "Mock Interview")}</Link>
          <Link to="/cover-letter">{t("nav.coverLetter", "Cover Letter Studio")}</Link>
          <Link to="/dashboard">{t("nav.dashboard", "ATS Dashboard")}</Link>
          <Link to="/signup">{t("nav.signup", "Get started")}</Link>
          <Link to="/login">{t("nav.login", "Log in")}</Link>
        </div>

        <div>
          <h2>{t("footer.careerReady", "Career-ready resumes")}</h2>
          <p>{t("footer.careerReadyDesc")}</p>
          <Link className="footer-cta" to="/dashboard">
            {t("footer.analyzeCta", "Analyze my resume →")}
          </Link>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>
          © {new Date().getFullYear()} {t("nav.brand", "ResumeAI")}. {t("footer.rights", "All rights reserved.")}
        </span>
        <span>{t("footer.built", "Built for better career decisions.")}</span>
      </div>
    </footer>
  );
};

export default Footer;
