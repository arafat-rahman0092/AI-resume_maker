import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useLanguage } from "../context/LanguageContext";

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
  const { lang, t } = useLanguage();

  const stats = [
    { value: lang === "bn" ? "১০,০০০+" : "10K+", label: lang === "bn" ? "রিজিউমে বিশ্লেষিত" : "Resumes Analyzed" },
    { value: lang === "bn" ? "৯৫%" : "95%", label: lang === "bn" ? "এটিএস সঠিকতা" : "ATS Accuracy" },
    { value: lang === "bn" ? "৫,০০০+" : "5K+", label: lang === "bn" ? "চাকরি ম্যাচিং" : "Jobs Matched" },
  ];

  const featureCards = [
    {
      icon: "📄",
      title: lang === "bn" ? "রিজিউমে বিশ্লেষণ" : "Resume Analysis",
      desc: lang === "bn"
        ? "এআই আপনার রিজিউমে গভীরভাবে স্ক্যান করে দুর্বল অংশগুলো নিমেষেই শনাক্ত করে।"
        : "AI scans your resume and finds weak points instantly.",
    },
    {
      icon: "🤖",
      title: lang === "bn" ? "স্মার্ট জব ম্যাচিং" : "Smart Job Match",
      desc: lang === "bn"
        ? "আপনার নিজস্ব টেকনিক্যাল স্কিলের ওপর ভিত্তি করে সেরা চাকরির সুপারিশ পান।"
        : "Get personalized job recommendations based on skills.",
    },
    {
      icon: "⚡",
      title: lang === "bn" ? "এটিএস অপ্টিমাইজেশন" : "ATS Optimization",
      desc: lang === "bn"
        ? "এটিএস স্কোর বাড়িয়ে আন্তর্জাতিক ও দেশীয় চাকরির ইন্টারভিউ পাওয়ার সম্ভাবনা বাড়ান।"
        : "Improve ATS score and increase interview chances.",
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden text-white">
      {/* Background Effects */}
      <div className="absolute left-0 top-0 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none" />
      <div className="absolute right-0 top-20 h-96 w-96 rounded-full bg-purple-600/20 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-pink-500/10 blur-3xl pointer-events-none" />

      {/* HERO */}
      <section className="relative flex min-h-[82vh] items-center justify-center px-6 py-12 lg:px-10">
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2">
          {/* Left Column */}
          <motion.div initial="hidden" animate="visible" variants={fadeUp}>
            <motion.div
              variants={fadeUp}
              custom={1}
              className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300 backdrop-blur-xl"
            >
              {t("home.badge", "✦ AI Powered Resume Analyzer")}
            </motion.div>

            <motion.h1
              variants={fadeUp}
              custom={2}
              className="text-4xl font-black leading-tight md:text-5xl lg:text-6xl tracking-tight"
            >
              {t("home.titlePart1", "Build Your")}{" "}
              <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                {t("home.titleGradient", "Dream Career")}
              </span>{" "}
              {t("home.titlePart2", "with AI")}
            </motion.h1>

            <motion.p
              variants={fadeUp}
              custom={3}
              className="mt-6 max-w-xl text-base text-gray-300 leading-relaxed font-normal"
            >
              {t("home.subtitle")}
            </motion.p>

            <motion.div
              variants={fadeUp}
              custom={4}
              className="mt-8 flex flex-col gap-3.5 sm:flex-row items-center"
            >
              <Link
                to="/builder"
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-400 via-cyan-300 to-purple-400 px-8 py-3.5 text-center text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 hover:scale-105 transition"
              >
                {t("home.btnBuild", "Build Resume ✨")}
              </Link>

              <Link to="/dashboard" className="w-full sm:w-auto">
                <button
                  type="button"
                  className="w-full sm:w-auto inline-flex items-center justify-center rounded-2xl border border-white/15 bg-white/5 px-8 py-3.5 text-sm font-semibold text-white hover:border-cyan-400/40 hover:bg-white/10 transition"
                >
                  {t("home.btnAnalyze", "Analyze Existing Resume")}
                </button>
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial="hidden"
              animate="visible"
              className="mt-14 grid grid-cols-3 gap-6 pt-6 border-t border-white/10"
            >
              {stats.map((item, i) => (
                <motion.div key={i} variants={fadeUp} custom={i + 1}>
                  <h2 className="text-2xl sm:text-3xl font-black text-cyan-400 tracking-tight">
                    {item.value}
                  </h2>
                  <p className="mt-1 text-xs text-gray-400 font-medium">
                    {item.label}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Column */}
          <motion.div
            initial={{ opacity: 0, x: 80 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex justify-center"
          >
            <img
              src="/fairi_logo-01.svg"
              alt="Hero Illustration"
              className="hidden lg:block w-full max-w-[420px] object-contain drop-shadow-[0_0_50px_rgba(34,211,238,0.4)]"
            />
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="relative px-6 py-20 lg:px-10 border-t border-white/5 bg-slate-950/40">
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 text-center">
            <h2 className="text-3xl font-black md:text-4xl tracking-tight">
              {t("home.featuresHeading", "Powerful AI Features")}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base text-gray-400 leading-relaxed">
              {t("home.featuresSub")}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featureCards.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl transition hover:-translate-y-1.5 hover:border-cyan-400/40 hover:bg-slate-900/80"
              >
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/15 border border-cyan-400/20 text-2xl">
                  {item.icon}
                </div>

                <h3 className="text-xl font-bold text-white tracking-tight">
                  {item.title}
                </h3>

                <p className="mt-3 text-xs text-gray-400 leading-relaxed">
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
