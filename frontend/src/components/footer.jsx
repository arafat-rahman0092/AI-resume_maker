import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="site-footer">
    <div className="container footer-grid">
      <div><Link className="brand" to="/"><span>✦</span> ResumeAI</Link><p>Practical AI guidance to help you present your best professional story.</p></div>
      <div><h2>Explore</h2><Link to="/jobs">Smart Jobs</Link><Link to="/features">Features</Link><Link to="/about">About us</Link><Link to="/contact">Contact</Link></div>
      <div><h2>Tools</h2><Link to="/builder">AI Resume Builder</Link><Link to="/cover-letter">AI Cover Letter Generator</Link><Link to="/dashboard">ATS Resume Dashboard</Link><Link to="/signup">Create account</Link><Link to="/login">Log in</Link></div>
      <div><h2>Career-ready resumes</h2><p>Analyze your resume, uncover keyword gaps, and turn feedback into your next opportunity.</p><Link className="footer-cta" to="/dashboard">Analyze my resume →</Link></div>
    </div>
    <div className="container footer-bottom"><span>© {new Date().getFullYear()} ResumeAI. All rights reserved.</span><span>Built for better career decisions.</span></div>
  </footer>
);

export default Footer;
