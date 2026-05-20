import react from "react";


const Footer = () =>  {
  return (
    <footer className="absolute bottom-0 left-0 right-0  relative overflow-hidden border-t border-white/10 bg-[#060816] text-white">
      {/* Background Glow */}
      <div className="absolute p-10 left-0 top-0 h-72 w-72 rounded-full bg-purple-600/20 blur-3xl" />
      <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />

      <div className="relative mx-auto flex max-w-7xl flex-col gap-10 px-6 py-14 lg:px-10">
        {/* Top Section */}
        <div className="grid pt- grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <h1 className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-2xl font-bold text-transparent">
              ✦ AI Powered Resume Analyzer
            </h1>

            <p className="mt-4 text-sm leading-relaxed text-gray-400">
              Smart AI-powered resume analysis and job recommendation
              platform helping developers and professionals find the
              right opportunities faster.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h2 className="mb-4 text-lg font-semibold text-white">
              Navigation
            </h2>

            <ul className="space-y-3 text-sm text-gray-400">
              <li>
                <a
                  href="#"
                  className="transition hover:text-cyan-400"
                >
                  Home
                </a>
              </li>

              <li>
                <a
                  href="#"
                  className="transition hover:text-cyan-400"
                >
                  Features
                </a>
              </li>

              <li>
                <a
                  href="#"
                  className="transition hover:text-cyan-400"
                >
                  Dashboard
                </a>
              </li>

              <li>
                <a
                  href="#"
                  className="transition hover:text-cyan-400"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Features */}
          <div>
            <h2 className="mb-4 text-lg font-semibold text-white">
              Features
            </h2>

            <ul className="space-y-3 text-sm text-gray-400">
              <li className="transition hover:text-purple-400">
                AI Resume Analysis
              </li>

              <li className="transition hover:text-purple-400">
                ATS Score Checker
              </li>

              <li className="transition hover:text-purple-400">
                Smart Job Matching
              </li>

              <li className="transition hover:text-purple-400">
                Skill Recommendations
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h2 className="mb-4 text-lg font-semibold text-white">
              Stay Updated
            </h2>

            <p className="mb-4 text-sm text-gray-400">
              Get career tips and latest AI updates directly in your inbox.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <input
                type="email"
                placeholder="Enter your email"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none backdrop-blur-lg transition focus:border-cyan-400"
              />

              <button className="rounded-xl bg-gradient-to-r from-cyan-500 to-purple-500 px-5 py-3 text-sm font-semibold transition hover:scale-105">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/20 to-transparent" />

        {/* Bottom Section */}
        <div className="flex flex-col items-center justify-between gap-4 text-center text-sm text-gray-500 md:flex-row">
          <p>
            © 2026 ResumeAI. All rights reserved.
          </p>

          <div className="flex items-center gap-6">
            <a
              href="#"
              className="transition hover:text-cyan-400"
            >
              Privacy Policy
            </a>

            <a
              href="#"
              className="transition hover:text-cyan-400"
            >
              Terms
            </a>

            <a
              href="#"
              className="transition hover:text-cyan-400"
            >
              Support
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
