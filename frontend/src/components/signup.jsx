import { useState } from "react";
import { Link } from "react-router-dom";
import { HiEye, HiEyeOff, HiLockClosed, HiMail, HiUser } from "react-icons/hi";

const Signup = () => {
  const [form, setForm] = useState({ name: "", email: "", password: "", accepted: false });
  const [showPassword, setShowPassword] = useState(false); const [message, setMessage] = useState("");
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const submit = (event) => { event.preventDefault(); if (!form.name || !form.email || form.password.length < 8 || !form.accepted) return setMessage("Add your details, choose an 8-character password, and accept the terms."); setMessage("Your account is ready. Welcome to ResumeAI!"); };
  return <section className="auth-page"><div className="auth-card">
    <div className="auth-badge"><span>✦</span> Start for free</div><h1>Create your account</h1><p className="auth-subtitle">Get focused feedback that makes your experience stand out.</p>
    <form onSubmit={submit} noValidate>
      <label>Full name<div className="field"><HiUser /><input value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Your name" autoComplete="name" /></div></label>
      <label>Email address<div className="field"><HiMail /><input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" autoComplete="email" /></div></label>
      <label>Password<div className="field"><HiLockClosed /><input type={showPassword ? "text" : "password"} value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="At least 8 characters" autoComplete="new-password" /><button type="button" className="password-toggle" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <HiEyeOff /> : <HiEye />}</button></div></label>
      <p className="password-hint">Use at least 8 characters for a stronger password.</p><label className="remember"><input type="checkbox" checked={form.accepted} onChange={(e) => update("accepted", e.target.checked)} /> I agree to the Terms and Privacy Policy</label>
      {message && <p className="auth-message">{message}</p>}<button className="button button-primary auth-submit" type="submit">Create account</button>
    </form>
    <div className="auth-divider"><span>or</span></div><button className="social-button" type="button">Continue with Google</button><p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
  </div></section>;
};

export default Signup;
