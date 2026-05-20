import react from "react";
import { Link } from "react-router-dom";

const NAV_LINKS = [
  { name: "Home", path: "/" },
  { name: "Features", path: "/features" },
  { name: "About", path: "/about" },
  { name: "Contact", path: "/contact" },
];

const Navbar = () => {
  const [open, setOpen] = react.useState(false);
  const [active, setActive] = react.useState("Home");

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 font-lx font-bold"
    >


      {/* Navbar */}
      <nav className="relative h-[60px] flex items-center px-6 border-sky-400/10  backdrop-blur-sm">

        {/* Top glow line */}
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-sky-400 to-transparent opacity-50" />

        {/* Logo */}
        <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 via-sky-400 to-blue-500 bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(56,189,248,0.35)]">
          ✦ AI  Resume
          Analyzer
        </h1>

        <div className="flex-1" />

        {/* Desktop Menu */}
        <div className="hidden lg:flex items-center gap-8">

          {/* Links */}
          <div className="flex items-center justify-center gap-10">

            {NAV_LINKS.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setActive(link.name)}
                className={`relative px-3 py-1.5 rounded-lg text-sm transition-all duration-200 ${
                  active === link.name
                    ? "text-white bg-sky-400/10"
                    : "text-sky-300"
                }`}
              >
                {link.name}

                {active === link.name && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-gradient-to-r from-sky-400 to-blue-500" />
                )}
              </Link>
            ))}

          </div>

          {/* Buttons */}
          <div className="flex items-center gap-3">
            <Link to="/Login">
              <button className="px-4 py-1.5 ml-80 rounded-lg text-sm text-sky-100 border border-sky-400/30 hover:border-sky-400/70 hover:bg-sky-400/10 transition-all">
                Login
              </button>

            </Link>


            <Link to="/Signup">
              <button className="px-5 py-1.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-purple-400 via-sky-400 to-blue-500 shadow-[0_0_20px_rgba(56,189,248,0.25)] hover:opacity-90 transition-all">
                Get Started
              </button>

            </Link>

            
          </div>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setOpen(!open)}
          className="lg:hidden ml-auto w-9 h-9 flex flex-col justify-center gap-1.5 px-2 border border-sky-400/20 rounded-lg"
        >
          <span
            className={`h-[2px] bg-sky-300 rounded transition-all ${
              open ? "rotate-45 translate-y-[7px]" : ""
            }`}
          />
          <span
            className={`h-[2px] bg-sky-300 rounded transition-all ${
              open ? "opacity-0" : ""
            }`}
          />
          <span
            className={`h-[2px] bg-sky-300 rounded transition-all ${
              open ? "-rotate-45 -translate-y-[7px]" : ""
            }`}
          />
        </button>
      </nav>

      {/* Mobile Drawer */}
      <div
        className={`lg:hidden overflow-hidden transition-all duration-300 rounded-2xl backdrop-blur-xl  border-sky-400/10 ${
          open ? "max-h-[400px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="flex flex-col gap-2 px-6 py-5">

          {/* Mobile Links */}
          {NAV_LINKS.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              onClick={() => {
                setActive(link.name);
                setOpen(false);
              }}
              className={`text-left px-4 py-2.5 rounded-lg text-sm transition-all ${
                active === link.name
                  ? "bg-sky-400/10 text-white"
                  : "text-sky-300 hover:bg-sky-400/10 hover:text-white"
              }`}
            >
              {link.name}
            </Link>
          ))}


          {/* Mobile Buttons */}
          <div className="flex flex-col gap-3 mt-2">

            <Link to="/login">
              <button
                onClick={() => setOpen(false)}
                className="w-full px-4 py-2.5 rounded-lg text-sm text-sky-100 border border-sky-400/30 hover:border-sky-400/70 hover:bg-sky-400/10 transition-all"
              >
                Login
              </button>
            </Link>

            <Link to="/signup">
              <button
                onClick={() => setOpen(false)}
                className="w-full px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-purple-400 via-sky-400 to-blue-500 shadow-[0_0_20px_rgba(56,189,248,0.25)] hover:opacity-90 transition-all"
              >
                Get Started
              </button>
            </Link>

          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;

