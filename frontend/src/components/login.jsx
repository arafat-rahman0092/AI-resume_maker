import React from "react";

const Login = () => {

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");

  return (
    <div className="min-h-screen flex items-center justify-center backdrop-blur-2xl relative overflow-hidden">

      {/* Card */}
      <div className="relative w-[320px] lg:w-[400px] p-8 rounded-2xl border border-sky-400/20 bg-white/5 backdrop-blur-2xl shadow-[0_0_40px_rgba(56,189,248,0.15)]">

        {/* Top glow line */}
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-sky-400 to-transparent opacity-60" />

        {/* Title */}
        <h1 className="text-xl font-semibold text-center bg-gradient-to-r from-purple-400 via-sky-400 to-blue-500 bg-clip-text text-transparent">
          Welcome Back
        </h1>

        <p className="text-center text-sky-200/70 text-sm mt-1">
          Login to continue your AI Resume journey
        </p>

        {/* Email */}
        <div className="mt-6">
          <label className="text-xs text-sky-200/70">Email</label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="w-full mt-1 px-4 py-2 rounded-lg bg-black/30 border border-sky-400/20 text-white text-sm outline-none focus:border-sky-400/60 focus:shadow-[0_0_15px_rgba(56,189,248,0.2)]"
          />
        </div>

        {/* Password */}
        <div className="mt-4">
          <label className="text-xs text-sky-200/70">Password</label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="w-full mt-1 px-4 py-2 rounded-lg bg-black/30 border border-sky-400/20 text-white text-sm outline-none focus:border-sky-400/60 focus:shadow-[0_0_15px_rgba(56,189,248,0.2)]"
          />
        </div>

        {/* Forgot */}
        <div className="flex justify-end mt-2">
          <button className="text-xs text-sky-300 hover:text-white transition">
            Forgot password?
          </button>
        </div>

        {/* Login Button */}
        <button className="w-full mt-6 py-2.5 rounded-lg font-semibold text-white text-sm bg-gradient-to-r from-purple-400 via-sky-400 to-blue-500 shadow-[0_0_25px_rgba(56,189,248,0.25)] hover:opacity-90 transition">
          Login
        </button>

        {/* Divider */}
        <div className="flex items-center gap-3 my-5">
          <div className="h-px flex-1 bg-sky-400/10" />

          <span className="text-xs text-sky-200/50">
            OR
          </span>

          <div className="h-px flex-1 bg-sky-400/10" />
        </div>

        {/* Google Login */}
        <button className="w-full text-sm py-2.5 rounded-lg border border-sky-400/20 text-sky-200 hover:bg-sky-400/10 transition">
          Continue with Google
        </button>

        {/* Footer */}
        <p className="text-xs text-center text-sky-200/50 mt-5">
          Don’t have an account?{" "}

          <span className="text-sky-300 cursor-pointer hover:text-white">
            Sign up
          </span>
        </p>

      </div>
    </div>
  );
};

export default Login;