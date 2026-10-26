import React from "react";
import { Link } from "react-router-dom";
import { HiCheckCircle, HiLightningBolt, HiUserGroup } from "react-icons/hi";
import { useLanguage } from "../context/LanguageContext";

export default function About() {
  const { lang, t } = useLanguage();

  const values = [
    {
      Icon: HiLightningBolt,
      title: lang === "bn" ? "কার্যকর এবং সহজবোধ্য" : "Actionable, not overwhelming",
      text: lang === "bn"
        ? "জটিল সমালোচনার পরিবর্তে সহজে বাস্তবায়নযোগ্য সুনির্দিষ্ট নির্দেশনা।"
        : "Clear next steps instead of an unreadable wall of feedback.",
    },
    {
      Icon: HiCheckCircle,
      title: lang === "bn" ? "আধুনিক নিয়োগ ব্যবস্থার উপযোগী" : "Built for modern hiring",
      text: lang === "bn"
        ? "নিয়োগকারী ও রিক্রুটাররা যে কাঠামো ও কি-ওয়ার্ড খোঁজেন তার নির্ভুল বিশ্লেষণ।"
        : "Analyze structure, language, and the keywords recruiters search for.",
    },
    {
      Icon: HiUserGroup,
      title: lang === "bn" ? "ক্যারিয়ারের প্রতিটি ধাপের জন্য" : "Made for every career stage",
      text: lang === "bn"
        ? "প্রথম চাকরির প্রস্তুতি থেকে শুরু করে সিনিয়র লিডারশিপ রোল পর্যন্ত।"
        : "From your first role to your next leadership move.",
    },
  ];

  return (
    <section className="page-section about-page">
      <div className="container">
        <div className="page-intro">
          <span className="eyebrow">{t("about.eyebrow", "Our mission")}</span>
          <h1>
            {t("about.heading", "Careers move faster when your resume is")}{" "}
            <em>{t("about.headingEm", "clear.")}</em>
          </h1>
          <p>{t("about.sub")}</p>
        </div>

        <div className="about-story">
          <div>
            <h2>{t("about.storyHeading", "Better tools for the job search.")}</h2>
            <p>{t("about.storyP")}</p>
            <Link className="button button-primary" to="/builder">
              {t("about.storyBtn", "Build a stronger resume")}
            </Link>
          </div>
          <div className="stat-panel">
            <strong>{lang === "bn" ? "১০,০০০+" : "10k+"}</strong>
            <span>{lang === "bn" ? "রিজিউমে পর্যালোচনা" : "resumes reviewed"}</span>
            <strong>{lang === "bn" ? "৯৫%" : "95%"}</strong>
            <span>{lang === "bn" ? "এটিএস-উপযোগী সুপারিশ" : "ATS-ready recommendations"}</span>
            <strong>{lang === "bn" ? "২৪/৭" : "24/7"}</strong>
            <span>{lang === "bn" ? "তাৎক্ষণিক ফিডব্যাক সুবিধা" : "feedback when you need it"}</span>
          </div>
        </div>

        <div className="value-grid">
          {values.map(({ Icon, title, text }) => (
            <article className="info-card" key={title}>
              <Icon />
              <h2>{title}</h2>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
