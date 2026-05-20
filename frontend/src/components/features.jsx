import React from "react";
import { Link } from "react-router-dom";

const Features = () => {
  const features = [
    {
      title: "AI Resume Analysis",
      icon: "📄",
      color: "from-cyan-500 to-blue-500",
      description:
        "Advanced AI deeply analyzes resumes and identifies missing skills, weak formatting, keyword gaps, and optimization opportunities.",
      points: [
        "Instant resume scanning",
        "Keyword optimization",
        "Professional formatting suggestions",
        "Industry-specific recommendations",
      ],
    },
    {
      title: "ATS Score Checker",
      icon: "⚡",
      color: "from-purple-500 to-pink-500",
      description:
        "Get a detailed ATS compatibility score and improve your chances of passing automated recruiter systems.",
      points: [
        "Real-time ATS score",
        "Missing keyword detection",
        "Resume readability analysis",
        "Job-specific optimization",
      ],
    },
    {
      title: "Smart Job Recommendations",
      icon: "🤖",
      color: "from-pink-500 to-orange-500",
      description:
        "AI-powered job matching engine recommends the most relevant jobs based on your resume, skills, and career goals.",
      points: [
        "Personalized job matching",
        "Skill-based filtering",
        "Remote & onsite opportunities",
        "Career growth recommendations",
      ],
    },
    {
      title: "Skill Gap Analysis",
      icon: "📊",
      color: "from-green-500 to-emerald-500",
      description:
        "Identify missing skills required for your target jobs and receive personalized improvement suggestions.",
      points: [
        "Missing skill detection",
        "Learning path suggestions",
        "Trending technology insights",
        "Career roadmap guidance",
      ],
    },
    {
      title: "AI Career Assistant",
      icon: "💡",
      color: "from-yellow-500 to-orange-500",
      description:
        "Interactive AI assistant helps users improve resumes, prepare for interviews, and grow their careers.",
      points: [
        "Resume writing assistance",
        "Interview preparation tips",
        "Career growth guidance",
        "Real-time AI feedback",
      ],
    },
    {
      title: "Analytics Dashboard",
      icon: "🚀",
      color: "from-indigo-500 to-purple-500",
      description:
        "Track resume performance, application success rates, and profile improvement over time.",
      points: [
        "Performance tracking",
        "Application insights",
        "Resume improvement history",
        "Success analytics",
      ],
    },
  ];

  return (
    <Link to="/features">
      <div className="relative min-h-screen overflow-hidden px-6 py-24 text-white lg:px-10">
        
        {/* Background Glow */}
        <div className="absolute left-0 top-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute right-0 top-40 h-96 w-96 rounded-full bg-purple-500/10 blur-3xl" />
      <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-pink-500/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        
        {/* Header */}
        <div className="text-center">
          <div className="mb-6 inline-flex items-center rounded-full border border-cyan-400/20 bg-cyan-400/10 px-5 py-2 text-sm text-cyan-300 backdrop-blur-xl">
            Explore Powerful AI Features
          </div>

          <h1 className="text-5xl font-black leading-tight md:text-6xl lg:text-7xl">
            Everything You Need{" "}
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              to Build Your Career
            </span>
          </h1>

          <p className="mx-auto mt-8 max-w-3xl text-lg leading-relaxed text-gray-400">
            ResumeAI combines artificial intelligence, resume optimization,
            ATS analysis, and job recommendation systems into one futuristic
            career platform.
          </p>
        </div>

        {/* Features Grid */}
        <div className="mt-24 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative overflow-hidden rounded-[32px] border border-white/10 bg-white/5 p-8 backdrop-blur-2xl transition duration-500 hover:-translate-y-3 hover:border-cyan-400/30"
            >
              {/* Glow */}
              <div
                className={`absolute inset-0 opacity-0 blur-3xl transition duration-500 group-hover:opacity-20 bg-gradient-to-r ${feature.color}`}
              />

              <div className="relative z-10">
                
                {/* Icon */}
                <div
                  className={`mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-r text-4xl ${feature.color}`}
                >
                  {feature.icon}
                </div>

                {/* Title */}
                <h2 className="text-3xl font-bold">
                  {feature.title}
                </h2>

                {/* Description */}
                <p className="mt-5 text-gray-400">
                  {feature.description}
                </p>

                {/* Points */}
                <div className="mt-8 space-y-4">
                  {feature.points.map((point, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 text-sm text-gray-300"
                    >
                      <div
                        className={`h-2 w-2 rounded-full bg-gradient-to-r ${feature.color}`}
                      />
                      {point}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-32 text-center">
          <h2 className="text-4xl font-black">
            Start Your Career Journey Now
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-gray-400">
            Use AI to upgrade your resume, improve ATS score, and get better jobs.
          </p>
          <Link to="/Signup">
            <button className="mt-10 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-500 px-10 py-4 font-semibold transition hover:scale-105">
              Get Started
            </button>
          </Link>
        </div>
      </div>
    </div>
    </Link>
  );
};

export default Features;