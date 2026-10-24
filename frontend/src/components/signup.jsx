import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HiEye, HiEyeOff, HiLockClosed, HiMail, HiUser, HiCheckCircle, HiExclamationCircle } from "react-icons/hi";
import { useAuth } from "../context/AuthContext";

const Signup = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [form, setForm] = useState({ name: "", email: "", password: "", accepted: false });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.password) {
      return setError("Please fill out all required fields.");
    }
    if (form.password.length < 6) {
      return setError("Password must be at least 6 characters long.");
    }
    if (!form.accepted) {
      return setError("Please accept the Terms and Privacy Policy to proceed.");
    }

    setLoading(true);
    setError("");

    try {
      await signup(form.name.trim(), form.email.trim(), form.password);
      setSuccess("Account created successfully! Welcome to ResumeAI.");
      setTimeout(() => navigate("/dashboard"), 800);
    } catch (err) {
      console.error("Signup error:", err);
      const detail = err.response?.data?.detail || "Could not create account. Please try again.";
      setError(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        <div className="auth-badge">
          <span>✦</span> Start for free
        </div>
        <h1>Create your account</h1>
        <p className="auth-subtitle">Save multiple resumes, track ATS scores, and get tailored job recommendations.</p>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
            <HiExclamationCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
            <HiCheckCircle className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={submit} noValidate>
          <label>
            Full name
            <div className="field">
              <HiUser />
              <input
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="Your full name"
                autoComplete="name"
                required
              />
            </div>
          </label>

          <label>
            Email address
            <div className="field">
              <HiMail />
              <input
                type="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>
          </label>

          <label>
            Password
            <div className="field">
              <HiLockClosed />
              <input
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
                placeholder="At least 6 characters"
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <HiEyeOff /> : <HiEye />}
              </button>
            </div>
          </label>

          <label className="remember">
            <input
              type="checkbox"
              checked={form.accepted}
              onChange={(e) => update("accepted", e.target.checked)}
            />{" "}
            I agree to the Terms and Privacy Policy
          </label>

          <button
            className="button button-primary auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </section>
  );
};

export default Signup;
