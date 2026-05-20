import React from "react";

const Signup = () => {

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");

  return (
    <div className=" min-h-screen flex items-center justify-center  relative overflow-hidden">

      {/* Card */}
      <div className=" p-8 w-[320px] lg:w-[400px] rounded-2xl border border-sky-400/20 bg-white/5 backdrop-blur-2xl shadow-[0_0_40px_rgba(56,189,248,0.15)]">

        {/* Top glow line */}
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-sky-400 to-transparent opacity-60" />

        {/* Title */}
        <h1 className="text-xl font-semibold text-center bg-gradient-to-r from-purple-400 via-sky-400 to-blue-500 bg-clip-text text-transparent">
          Create Account
        </h1>

        <p className="text-center text-sky-200/70 text-sm mt-1">
          Join AI Resume Analyzer and start your journey
        </p>

        {/* Name */}
        <div className="mt-6">
          <label className="text-xs text-sky-200/70">
            Full Name
          </label>

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            className="w-full mt-1 px-4 py-2 rounded-lg bg-black/30 border border-sky-400/20 text-white outline-none focus:border-sky-400/60 focus:shadow-[0_0_15px_rgba(56,189,248,0.2)]"
          />
        </div>

        {/* Email */}
        <div className="mt-4">
          <label className="text-xs text-sky-200/70">
            Email
          </label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="w-full mt-1 px-4 py-2 rounded-lg bg-black/30 border border-sky-400/20 text-white outline-none focus:border-sky-400/60 focus:shadow-[0_0_15px_rgba(56,189,248,0.2)]"
          />
        </div>

        {/* Password */}
        <div className="mt-4">
          <label className="text-xs text-sky-200/70">
            Password
          </label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a password"
            className="w-full mt-1 px-4 py-2 rounded-lg bg-black/30 border border-sky-400/20 text-white outline-none focus:border-sky-400/60 focus:shadow-[0_0_15px_rgba(56,189,248,0.2)]"
          />
        </div>

        {/* Terms */}
        <div className="flex items-center gap-2 mt-4">
          <input type="checkbox" className="accent-sky-400" />

          <p className="text-xs text-sky-200/60">
            I agree to the Terms & Privacy Policy
          </p>
        </div>

        {/* Button */}
        <button className="w-full mt-6 py-2.5 rounded-lg font-semibold text-white bg-gradient-to-r from-purple-400 via-sky-400 to-blue-500 shadow-[0_0_25px_rgba(56,189,248,0.25)] hover:opacity-90 transition">
          Sign Up
        </button>

        {/* Divider */}
        <div className="flex items-center gap-3 my-5">
          <div className="h-px flex-1 bg-sky-400/10" />

          <span className="text-xs text-sky-200/50">
            OR
          </span>

          <div className="h-px flex-1 bg-sky-400/10" />
        </div>

        {/* Google signup */}
        <button className="w-full py-2.5 rounded-lg border border-sky-400/20 text-sky-200 hover:bg-sky-400/10 transition">
          Continue with Google
        </button>

        {/* Footer */}
        <p className="text-xs text-center text-sky-200/50 mt-5">
          Already have an account?{" "}

          <span className="text-sky-300 cursor-pointer hover:text-white">
            Login
          </span>
        </p>

      </div>
    </div>
  );
};

export default Signup;