import { useState } from "react";
import { Link } from "react-router-dom";
import { HiEye, HiEyeOff, HiLockClosed, HiMail, HiCheckCircle } from "react-icons/hi";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  const submit = (event) => {
    event.preventDefault();
    if (!email || !password) return setMessage("Enter your email address and password to continue.");
    setMessage("Signed in successfully. Your dashboard is ready.");
  };

  return <section className="auth-page"><div className="auth-card">
    <div className="auth-badge"><HiCheckCircle /> Your career workspace</div>
    <h1>Welcome back</h1><p className="auth-subtitle">Log in to review your resume and track your progress.</p>
    <form onSubmit={submit} noValidate>
      <label>Email address<div className="field"><HiMail /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" /></div></label>
      <label>Password<div className="field"><HiLockClosed /><input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" /><button type="button" className="password-toggle" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <HiEyeOff /> : <HiEye />}</button></div></label>
      <div className="auth-row"><label className="remember"><input type="checkbox" /> Remember me</label><button type="button" className="text-button">Forgot password?</button></div>
      {message && <p className="auth-message">{message}</p>}<button className="button button-primary auth-submit" type="submit">Log in</button>
    </form>
    <div className="auth-divider"><span>or</span></div><button className="social-button" type="button">Continue with Google</button>
    <p className="auth-switch">New to ResumeAI? <Link to="/signup">Create an account</Link></p>
  </div></section>;
};

export default Login;
