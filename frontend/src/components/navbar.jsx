import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { HiMenuAlt3, HiX, HiLogout, HiUserCircle, HiGlobeAlt } from "react-icons/hi";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

const navItems = [
  { key: "nav.home", path: "/" },
  { key: "nav.builder", path: "/builder" },
  { key: "nav.jobs", path: "/jobs" },
  { key: "nav.coverLetter", path: "/cover-letter" },
  { key: "nav.interview", path: "/interview" },
  { key: "nav.dashboard", path: "/dashboard" },
  { key: "nav.features", path: "/features" },
  { key: "nav.about", path: "/about" },
  { key: "nav.contact", path: "/contact" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const closeMenu = () => setOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/");
  };

  const LanguageSwitcher = () => (
    <button
      type="button"
      onClick={toggleLanguage}
      className="language-switcher-pill"
      title={lang === "en" ? "বাংলা ভাষায় পরিবর্তন করুন" : "Switch to English"}
      aria-label="Toggle language"
    >
      <HiGlobeAlt className="globe-icon" />
      <span className={lang === "en" ? "lang-active" : "lang-inactive"}>EN</span>
      <span className="lang-divider">|</span>
      <span className={lang === "bn" ? "lang-active" : "lang-inactive"}>বাং</span>
    </button>
  );

  return (
    <header className="site-header no-print">
      <nav className="navbar-container" aria-label="Main navigation">
        {/* Brand Logo & Sparkle */}
        <Link className="brand" to="/" onClick={closeMenu}>
          <span className="brand-icon">✦</span>
          <span className="brand-title">
            Resume<span className="text-cyan-400">AI</span>
          </span>
        </Link>

        {/* Desktop Navigation Links (Centered & Perfectly Aligned) */}
        <div className="desktop-nav">
          {navItems.map(({ key, path }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              {t(key)}
            </NavLink>
          ))}
        </div>

        {/* Desktop Action Buttons */}
        <div className="desktop-actions">
          <LanguageSwitcher />

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <div className="user-profile-badge">
                <HiUserCircle className="text-base text-cyan-400 shrink-0" />
                <span>{user?.name?.split(" ")[0] || "User"}</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="button button-quiet"
                title="Log out of your account"
              >
                <HiLogout className="text-sm shrink-0" />
                <span>{t("nav.logout", "Log out")}</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link className="button button-quiet" to="/login">
                {t("nav.login", "Log in")}
              </Link>
              <Link className="button button-primary" to="/signup">
                {t("nav.signup", "Get started")}
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Trigger Group (Language Switcher + Hamburger Toggle) */}
        <div className="mobile-trigger-group">
          <LanguageSwitcher />
          <button
            className="menu-button"
            aria-label="Toggle navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <HiX /> : <HiMenuAlt3 />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Navigation */}
      {open && (
        <div className="mobile-nav">
          <div className="flex flex-col gap-1">
            {navItems.map(({ key, path }) => (
              <NavLink
                key={path}
                to={path}
                end={path === "/"}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `mobile-nav-link ${isActive ? "active" : ""}`
                }
              >
                {t(key)}
              </NavLink>
            ))}
          </div>

          <div className="pt-3 mt-2 border-t border-white/10 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-2 px-3 py-2 text-xs text-cyan-300 font-semibold bg-cyan-500/10 rounded-xl border border-cyan-400/20">
                  <HiUserCircle className="text-base text-cyan-400 shrink-0" />
                  <span>{user?.name || user?.email}</span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="button button-quiet w-full justify-start gap-2"
                >
                  <HiLogout /> {t("nav.logout", "Log out")}
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  className="button button-quiet justify-center"
                  to="/login"
                  onClick={closeMenu}
                >
                  {t("nav.login", "Log in")}
                </Link>
                <Link
                  className="button button-primary justify-center"
                  to="/signup"
                  onClick={closeMenu}
                >
                  {t("nav.signup", "Get started")}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
