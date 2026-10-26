import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

const Features = () => {
  const { lang, t } = useLanguage();

  const features = [
    {
      title: lang === "bn" ? "এআই রিজিউমে অ্যানালাইসিস" : "AI Resume Analysis",
      icon: "📄",
      color: "from-cyan-500 to-blue-500",
      description: lang === "bn"
        ? "উন্নত এআই আপনার রিজিউমে বিশ্লেষণ করে ঘাটতি থাকা টেকনিক্যাল স্কিল, ফরম্যাটিং সমস্যা এবং কি-ওয়ার্ডের ফাঁকগুলো চিহ্নিত করে।"
        : "Advanced AI deeply analyzes resumes and identifies missing skills, weak formatting, keyword gaps, and optimization opportunities.",
      points: lang === "bn"
        ? [
            "তাৎক্ষণিক রিজিউমে স্ক্যানিং",
            "কি-ওয়ার্ড অপ্টিমাইজেশন",
            "পেশাদার ফরম্যাটিং পরামর্শ",
            "ইন্ডাস্ট্রিভিত্তিক সুপারিশ",
          ]
        : [
            "Instant resume scanning",
            "Keyword optimization",
            "Professional formatting suggestions",
            "Industry-specific recommendations",
          ],
    },
    {
      title: lang === "bn" ? "এটিএস স্কোর চেকার" : "ATS Score Checker",
      icon: "⚡",
      color: "from-purple-500 to-pink-500",
      description: lang === "bn"
        ? "বিস্তারিত এটিএস কম্প্যাটিবিলিটি স্কোর পান এবং নিয়োগকারীদের স্বয়ংক্রিয় ফিল্টারিং পার করার সম্ভাবনা বাড়ান।"
        : "Get a detailed ATS compatibility score and improve your chances of passing automated recruiter systems.",
      points: lang === "bn"
        ? [
            "রিয়েল-টাইম এটিএস স্কোর",
            "মিসিং কি-ওয়ার্ড শনাক্তকরণ",
            "রিজিউমে রিডাবিলিটি বিশ্লেষণ",
            "জব-নির্দিষ্ট অপ্টিমাইজেশন",
          ]
        : [
            "Real-time ATS score",
            "Missing keyword detection",
            "Resume readability analysis",
            "Job-specific optimization",
          ],
    },
    {
      title: lang === "bn" ? "স্মার্ট জব রেকমেন্ডেশন" : "Smart Job Recommendations",
      icon: "🤖",
      color: "from-pink-500 to-orange-500",
      description: lang === "bn"
        ? "এআই চালিত জব ম্যাচিং ইঞ্জিন আপনার রিজিউমে ও দক্ষতার ওপর ভিত্তি করে সর্বাধিক প্রাসঙ্গিক সার্কুলার খুঁজে দেয়।"
        : "AI-powered job matching engine recommends the most relevant jobs based on your resume, skills, and career goals.",
      points: lang === "bn"
        ? [
            "ব্যক্তিগত চাকরির ম্যাচিং",
            "স্কিল-ভিত্তিক ফিল্টারিং",
            "রিমোট ও গ্লোবাল সুযোগসমূহ",
            "ক্যারিয়ার গ্রোথ পরামর্শ",
          ]
        : [
            "Personalized job matching",
            "Skill-based filtering",
            "Remote & onsite opportunities",
            "Career growth recommendations",
          ],
    },
    {
      title: lang === "bn" ? "স্কিল গ্যাপ অ্যানালাইসিস" : "Skill Gap Analysis",
      icon: "📊",
      color: "from-green-500 to-emerald-500",
      description: lang === "bn"
        ? "কাঙ্ক্ষিত চাকরির জন্য কোন কোন দক্ষতা আপনার রিজিউমেতে নেই তা শনাক্ত করুন এবং উন্নতির উপায় জানুন।"
        : "Identify missing skills required for your target jobs and receive personalized improvement suggestions.",
      points: lang === "bn"
        ? [
            "অনুপস্থিত স্কিল শনাক্তকরণ",
            "শেখার সুনির্দিষ্ট রূপরেখা",
            "বর্তমান ট্রেন্ডিং টেকনোলজি",
            "ক্যারিয়ার রোডম্যাপ সহায়তা",
          ]
        : [
            "Missing skill detection",
            "Learning path suggestions",
            "Trending technology insights",
            "Career roadmap guidance",
          ],
    },
    {
      title: lang === "bn" ? "গুগল X-Y-Z বুলেট অ্যাসিস্ট্যান্ট" : "Google X-Y-Z Assistant",
      icon: "💡",
      color: "from-yellow-500 to-orange-500",
      description: lang === "bn"
        ? "গুগলের বিশ্বখ্যাত ফর্মুলা দিয়ে কাজের অর্জনগুলোকে শক্তিশালী ও পরিমাপযোগ্য অ্যাকশন বুলেটে রূপান্তর করুন।"
        : "Transform basic responsibilities into high-impact, measurable bullet points using Google's formula.",
      points: lang === "bn"
        ? [
            "পরিমাপযোগ্য ফলাফল যোগ",
            "পাওয়ার অ্যাকশন ভার্ব",
            "বিজনেস ইমপ্যাক্ট হাইলাইট",
            "১-ক্লিক বুলেট রিফ্রেজার",
          ]
        : [
            "Quantifiable metrics integration",
            "High-impact action verbs",
            "Business impact highlights",
            "1-click bullet rephraser",
          ],
    },
    {
      title: lang === "bn" ? "অ্যাপ্লিকেশন ট্র্যাকার ড্যাশবোর্ড" : "Analytics & Application Tracker",
      icon: "🚀",
      color: "from-indigo-500 to-purple-500",
      description: lang === "bn"
        ? "আবেদনকৃত সব সার্কুলার কানবান পাইপলাইনে ট্র্যাক করুন এবং ইন্টারভিউ প্রস্তুতি সম্পূর্ণ নিয়ন্ত্রণে রাখুন।"
        : "Track resume performance, application success rates, and pipeline status over time.",
      points: lang === "bn"
        ? [
            "কানবান পাইপলাইন ট্র্যাকিং",
            "রিয়েল-টাইম স্ট্যাটাস ফিল্টার",
            "আবেদনের নোট ও তারিখ",
            "সম্পূর্ণ গোপনীয়তা রক্ষা",
          ]
        : [
            "Kanban pipeline tracking",
            "Application status insight",
            "Resume improvement history",
            "Complete privacy guaranteed",
          ],
    },
    {
      title: lang === "bn" ? "এআই মক ইন্টারভিউ ও সিমুলেটর" : "AI Mock Interview Simulator",
      icon: "🎙️",
      color: "from-cyan-400 to-emerald-500",
      description: lang === "bn"
        ? "ভয়েস ও টেক্সট ইনপুটের মাধ্যমে টেকনিক্যাল ও এসটিএআর প্রশ্ন অনুশীলন করুন, ইনস্ট্যান্ট এআই স্কোর ও বিশ্বমানের মডেল উত্তর পান।"
        : "Practice role-specific technical deep-dives and STAR behavioral questions with voice transcription, instant AI scoring, and FAANG model answers.",
      points: lang === "bn"
        ? [
            "রিয়েল-টাইম ভয়েস ও টেক্সট প্র্যাকটিস",
            "এসটিএআর (STAR) ফ্রেমওয়ার্ক বিশ্লেষণ",
            "মিসিং কি-ওয়ার্ড শনাক্তকরণ",
            "বিশ্বমানের আদর্শ মডেল উত্তর",
          ]
        : [
            "Voice speech & text practice",
            "STAR behavioral framework check",
            "Missing keywords & concept gap audit",
            "FAANG-grade staff model answers",
          ],
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden px-6 py-16 text-white lg:px-10">
      {/* Background Glow */}
      <div className="absolute left-0 top-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
      <div className="absolute right-0 top-40 h-96 w-96 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-pink-500/10 blur-3xl pointer-events-none" />

      <div className="relative mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center">
          <div className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-5 py-2 text-xs sm:text-sm font-semibold text-cyan-300 backdrop-blur-xl">
            {t("featuresPage.badge", "Explore Powerful AI Features")}
          </div>

          <h1 className="text-4xl font-black leading-tight md:text-5xl lg:text-6xl tracking-tight">
            {t("featuresPage.titlePart1", "Everything You Need")}{" "}
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              {t("featuresPage.titleGradient", "to Build Your Career")}
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-3xl text-sm sm:text-base leading-relaxed text-gray-300">
            {t("featuresPage.subtitle")}
          </p>
        </div>

        {/* Features Grid */}
        <div className="mt-16 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative overflow-hidden rounded-[28px] border border-white/10 bg-slate-900/50 p-6 backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:border-cyan-400/30 hover:bg-slate-900/80"
            >
              {/* Glow */}
              <div
                className={`absolute inset-0 opacity-0 blur-3xl transition duration-500 group-hover:opacity-20 bg-gradient-to-r ${feature.color}`}
              />

              <div className="relative z-10">
                {/* Icon */}
                <div
                  className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-r text-2xl ${feature.color}`}
                >
                  {feature.icon}
                </div>

                {/* Title */}
                <h2 className="text-xl font-bold tracking-tight text-white">
                  {feature.title}
                </h2>

                {/* Description */}
                <p className="mt-3 text-xs leading-relaxed text-gray-300">
                  {feature.description}
                </p>

                {/* Points */}
                <div className="mt-6 space-y-2.5">
                  {feature.points.map((point, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2.5 text-xs text-gray-300"
                    >
                      <div
                        className={`h-1.5 w-1.5 rounded-full shrink-0 bg-gradient-to-r ${feature.color}`}
                      />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-20 text-center rounded-3xl border border-white/10 bg-slate-900/40 p-10 backdrop-blur-xl max-w-4xl mx-auto">
          <h2 className="text-3xl font-black tracking-tight text-white">
            {t("featuresPage.ctaHeading", "Start Your Career Journey Now")}
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm text-gray-400 leading-relaxed">
            {t("featuresPage.ctaSub")}
          </p>
          <Link to="/signup">
            <button
              type="button"
              className="mt-8 rounded-2xl bg-gradient-to-r from-cyan-400 to-purple-400 px-9 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:scale-105"
            >
              {t("featuresPage.ctaBtn", "Get Started")}
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Features;
