import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HiEye, HiEyeOff, HiLockClosed, HiMail, HiCheckCircle, HiExclamationCircle } from "react-icons/hi";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { lang, t } = useLanguage();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    if (!email || !password) {
      return setError(lang === "bn" ? "অনুগ্রহ করে আপনার ইমেইল ও পাসওয়ার্ড লিখুন।" : "Please enter your email address and password.");
    }

    setLoading(true);
    setError("");

    try {
      await login(email, password);
      setSuccess(lang === "bn" ? "স্বাগতম! ড্যাশবোর্ডে নিয়ে যাওয়া হচ্ছে..." : "Welcome back! Redirecting to dashboard...");
      setTimeout(() => navigate("/dashboard"), 800);
    } catch (err) {
      console.error("Login error:", err);
      const detail = err.response?.data?.detail || (lang === "bn" ? "ভুল ইমেইল বা পাসওয়ার্ড। আবার চেষ্টা করুন।" : "Invalid email or password. Please try again.");
      setError(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        <div className="auth-badge">
          <HiCheckCircle /> {t("auth.workspaceBadge", "Your career workspace")}
        </div>
        <h1>{t("auth.welcomeBack", "Welcome back")}</h1>
        <p className="auth-subtitle">{t("auth.loginSubtitle")}</p>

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
            {t("auth.email", "Email Address")}
            <div className="field">
              <HiMail />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("auth.emailPlaceholder", "you@example.com")}
                autoComplete="email"
                required
              />
            </div>
          </label>

          <label>
            {t("auth.password", "Password")}
            <div className="field">
              <HiLockClosed />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={lang === "bn" ? "পাসওয়ার্ড লিখুন" : "Enter your password"}
                autoComplete="current-password"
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

          <button
            className="button button-primary auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? (lang === "bn" ? "যাচাই করা হচ্ছে..." : "Authenticating...") : t("auth.loginBtn", "Log in")}
          </button>
        </form>

        <p className="auth-switch">
          {t("auth.noAccount", "Don't have an account?")}{" "}
          <Link to="/signup">{t("auth.signupLink", "Create an account")}</Link>
        </p>
      </div>
    </section>
  );
};

export default Login;
