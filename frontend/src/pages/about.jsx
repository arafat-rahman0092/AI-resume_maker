import { Link } from "react-router-dom";
import { HiCheckCircle, HiLightningBolt, HiUserGroup } from "react-icons/hi";

const values = [[HiLightningBolt, "Actionable, not overwhelming", "Clear next steps instead of an unreadable wall of feedback."], [HiCheckCircle, "Built for modern hiring", "Analyze structure, language, and the keywords recruiters search for."], [HiUserGroup, "Made for every career stage", "From your first role to your next leadership move."]];

export default function About() {
  return <section className="page-section about-page"><div className="container">
    <div className="page-intro"><span className="eyebrow">Our mission</span><h1>Careers move faster when your resume is <em>clear.</em></h1><p>ResumeAI gives job seekers practical feedback so strong experience does not get lost in a weak first impression.</p></div>
    <div className="about-story"><div><h2>Better tools for the job search.</h2><p>Writing a great resume should not require guessing which details matter. We combine resume best practices with AI-powered analysis to help candidates communicate their strengths with confidence.</p><Link className="button button-primary" to="/builder">Build a stronger resume</Link></div><div className="stat-panel"><strong>10k+</strong><span>resumes reviewed</span><strong>95%</strong><span>ATS-ready recommendations</span><strong>24/7</strong><span>feedback when you need it</span></div></div>
    <div className="value-grid">{values.map(([Icon, title, text]) => <article className="info-card" key={title}><Icon/><h2>{title}</h2><p>{text}</p></article>)}</div>
  </div></section>;
}
