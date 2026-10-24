import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { HiMenuAlt3, HiX, HiLogout, HiUserCircle } from "react-icons/hi";
import { useAuth } from "../context/AuthContext";

const links = [
  ["Home", "/"],
  ["Builder", "/builder"],
  ["Cover Letter", "/cover-letter"],
  ["Dashboard", "/dashboard"],
  ["Jobs", "/jobs"],
  ["Features", "/features"],
  ["About", "/about"],
  ["Contact", "/contact"],
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const closeMenu = () => setOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/");
  };

  return (
    <header className="site-header no-print">
      <nav className="navbar container" aria-label="Main navigation">
        <Link className="brand" to="/" onClick={closeMenu}>
          <span>✦</span> ResumeAI
        </Link>

        <div className="desktop-nav">
          {links.map(([label, path]) => (
            <NavLink key={path} to={path} end={path === "/"}>
              {label}
            </NavLink>
          ))}
        </div>

        <div className="desktop-actions">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
                <HiUserCircle className="text-base text-cyan-400" />
                <span>{user?.name?.split(" ")[0] || "User"}</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="button button-quiet text-xs flex items-center gap-1"
                title="Log out of your account"
              >
                <HiLogout /> Log out
              </button>
            </div>
          ) : (
            <>
              <Link className="button button-quiet" to="/login">
                Log in
              </Link>
              <Link className="button button-primary" to="/signup">
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          className="menu-button"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <HiX /> : <HiMenuAlt3 />}
        </button>
      </nav>

      {open && (
        <div className="mobile-nav container">
          {links.map(([label, path]) => (
            <NavLink key={path} to={path} end={path === "/"} onClick={closeMenu}>
              {label}
            </NavLink>
          ))}

          {isAuthenticated ? (
            <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
              <span className="text-xs text-cyan-300 font-semibold px-2">
                Signed in as {user?.email}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="button button-quiet text-xs text-left"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
              <Link className="button button-quiet" to="/login" onClick={closeMenu}>
                Log in
              </Link>
              <Link className="button button-primary" to="/signup" onClick={closeMenu}>
                Get started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
