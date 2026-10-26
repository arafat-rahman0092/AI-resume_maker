import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HiEye, HiEyeOff, HiLockClosed, HiMail, HiUser, HiCheckCircle, HiExclamationCircle } from "react-icons/hi";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

const Signup = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const { lang, t } = useLanguage();

  const [form, setForm] = useState({ name: "", email: "", password: "", accepted: false });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.password) {
      return setError(lang === "bn" ? "অনুগ্রহ করে প্রয়োজনীয় সকল তথ্য পূরণ করুন।" : "Please fill out all required fields.");
    }
    if (form.password.length < 6) {
      return setError(lang === "bn" ? "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" : "Password must be at least 6 characters long.");
    }
    if (!form.accepted) {
      return setError(lang === "bn" ? "এগিয়ে যেতে শর্তাবলী ও গোপনীয়তা নীতিতে সম্মতি দিন।" : "Please accept the Terms and Privacy Policy to proceed.");
    }

    setLoading(true);
    setError("");

    try {
      await signup(form.name.trim(), form.email.trim(), form.password);
      setSuccess(lang === "bn" ? "অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে! স্বাগতম।" : "Account created successfully! Welcome to ResumeAI.");
      setTimeout(() => navigate("/dashboard"), 800);
    } catch (err) {
      console.error("Signup error:", err);
      const detail = err.response?.data?.detail || (lang === "bn" ? "অ্যাকাউন্ট তৈরি করা যায়নি। আবার চেষ্টা করুন।" : "Could not create account. Please try again.");
      setError(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        <div className="auth-badge">
          <span>✦</span> {lang === "bn" ? "বিনামূল্যে শুরু করুন" : "Start for free"}
        </div>
        <h1>{t("auth.createAccount", "Create your account")}</h1>
        <p className="auth-subtitle">{t("auth.signupSubtitle")}</p>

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
            {t("auth.fullName", "Full Name")}
            <div className="field">
              <HiUser />
              <input
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder={t("auth.fullNamePlaceholder", "Alex Rivera")}
                autoComplete="name"
                required
              />
            </div>
          </label>

          <label>
            {t("auth.email", "Email Address")}
            <div className="field">
              <HiMail />
              <input
                type="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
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
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
                placeholder={lang === "bn" ? "কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড" : "At least 6 characters"}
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
            {lang === "bn" ? "আমি শর্তাবলী এবং গোপনীয়তা নীতিতে সম্মতি জানাচ্ছি" : "I agree to the Terms and Privacy Policy"}
          </label>

          <button
            className="button button-primary auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? (lang === "bn" ? "অ্যাকাউন্ট তৈরি হচ্ছে..." : "Creating account...") : t("auth.signupBtn", "Create account")}
          </button>
        </form>

        <p className="auth-switch">
          {t("auth.hasAccount", "Already have an account?")}{" "}
          <Link to="/login">{t("auth.loginLink", "Log in")}</Link>
        </p>
      </div>
    </section>
  );
};

export default Signup;
