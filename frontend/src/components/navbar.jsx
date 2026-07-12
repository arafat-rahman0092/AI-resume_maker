import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { HiMenuAlt3, HiX } from "react-icons/hi";

const links = [
  ["Home", "/"],
  ["Features", "/features"],
  ["About", "/about"],
  ["Contact", "/contact"],
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const closeMenu = () => setOpen(false);

  return (
    <header className="site-header">
      <nav className="navbar container" aria-label="Main navigation">
        <Link className="brand" to="/" onClick={closeMenu}><span>✦</span> ResumeAI</Link>
        <div className="desktop-nav">
          {links.map(([label, path]) => <NavLink key={path} to={path} end={path === "/"}>{label}</NavLink>)}
        </div>
        <div className="desktop-actions">
          <Link className="button button-quiet" to="/login">Log in</Link>
          <Link className="button button-primary" to="/signup">Get started</Link>
        </div>
        <button className="menu-button" aria-label="Toggle navigation" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <HiX /> : <HiMenuAlt3 />}</button>
      </nav>
      {open && <div className="mobile-nav container">
        {links.map(([label, path]) => <NavLink key={path} to={path} end={path === "/"} onClick={closeMenu}>{label}</NavLink>)}
        <Link className="button button-quiet" to="/login" onClick={closeMenu}>Log in</Link>
        <Link className="button button-primary" to="/signup" onClick={closeMenu}>Get started</Link>
      </div>}
    </header>
  );
};

export default Navbar;
