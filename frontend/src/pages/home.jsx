import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i = 1) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.2,
      duration: 0.6,
      ease: "easeOut",
    },
  }),
};

const Home = () => {
  return (
    <div className="relative min-h-screen overflow-hidden text-white">

      {/* Background Effects */}
      <div className="absolute left-0 top-0 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl" />
      <div className="absolute right-0 top-20 h-96 w-96 rounded-full bg-purple-600/20 blur-3xl" />
      <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-pink-500/10 blur-3xl" />

      {/* HERO */}
      <section className="relative flex min-h-[82vh] items-center justify-center px-6 py-12 lg:px-10 ">
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2">

  {/* Left Column */}
  <motion.div
    initial="hidden"
    animate="visible"
    variants={fadeUp}
  >
    <motion.div
      variants={fadeUp}
      custom={1}
      className="mb-5 inline-flex items-center rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-xs text-cyan-300 backdrop-blur-xl"
    >
      ✦ AI Powered Resume Analyzer
    </motion.div>

    <motion.h1
      variants={fadeUp}
      custom={2}
      className="text-4xl font-black leading-tight md:text-5xl lg:text-6xl"
    >
      Build Your{" "}
      <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
        Dream Career
      </span>{" "}
      with AI
    </motion.h1>

    <motion.p
      variants={fadeUp}
      custom={3}
      className="mt-6 max-w-xl text-base text-gray-400"
    >
      Analyze resumes instantly, improve ATS scores, and get intelligent
      job recommendations powered by AI.
    </motion.p>

    <motion.div
      variants={fadeUp}
      custom={4}
      className="mt-8 flex flex-col gap-3 sm:flex-row"
    >
      <Link to="/builder" className="rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-500 px-8 py-4 text-center font-bold text-slate-950 hover:scale-105 transition">
        Build Resume ✨
      </Link>

      <Link to="/dashboard">
        <button className="rounded-2xl border border-white/10 bg-white/5 px-8 py-4 font-semibold hover:border-cyan-400/40 hover:bg-white/10 transition">
          Analyze Existing Resume
        </button>
      </Link>
    </motion.div>

    {/* Stats */}
    <motion.div
      initial="hidden"
      animate="visible"
      className="mt-16 grid grid-cols-3 gap-6"
    >
      {[
        { value: "10K+", label: "Resumes Analyzed" },
        { value: "95%", label: "ATS Accuracy" },
        { value: "5K+", label: "Jobs Matched" },
      ].map((item, i) => (
        <motion.div
          key={i}
          variants={fadeUp}
          custom={i + 1}
        >
          <h2 className="text-3xl font-bold text-cyan-400">
            {item.value}
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            {item.label}
          </p>
        </motion.div>
      ))}
    </motion.div>
  </motion.div>

  {/* Right Column */}
  <motion.div
    initial={{ opacity: 0, x: 100 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.8 }}
    className="flex justify-center"
  >
    <img
      src="/fairi_logo-01.svg"
      alt="Hero"
      className="hidden lg:block w-full ml-[200px] mt-[-100px] max-w-[400px] object-contain drop-shadow-[0_0_40px_rgba(34,211,238,0.5)]"
    />
  </motion.div>

</div>
      </section>

      {/* FEATURES */}
      <section id="features" className="relative px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-6xl">

          <div className="mb-16 text-center">
            <h2 className="text-3xl font-black md:text-4xl">
              Powerful AI Features
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base text-gray-400">
              Everything you need to optimize your resume and land better
              opportunities.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">

            {[
              {
                icon: "📄",
                title: "Resume Analysis",
                desc: "AI scans your resume and finds weak points instantly.",
              },
              {
                icon: "🤖",
                title: "Smart Job Match",
                desc: "Get personalized job recommendations based on skills.",
              },
              {
                icon: "⚡",
                title: "ATS Optimization",
                desc: "Improve ATS score and increase interview chances.",
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition hover:-translate-y-2"
              >
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/20 text-3xl">
                  {item.icon}
                </div>

                <h3 className="text-2xl font-bold">
                  {item.title}
                </h3>

                <p className="mt-4 text-gray-400">
                  {item.desc}
                </p>
              </motion.div>
            ))}

          </div>

        </div>
      </section>

    </div>
  );
};

export default Home;
