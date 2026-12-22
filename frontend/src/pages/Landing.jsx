import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import ScoreRing from "../components/ScoreRing";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import { useDemo } from "../context/DemoContext";
import logoWordmark from "../assets/logo-wordmark.png";

const heroContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const heroItem = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" },
  },
};

const previewSkills = [
  { name: "python", percent: 100, count: "3/3" },
  { name: "fastapi", percent: 100, count: "2/2" },
  { name: "aws", percent: 33, count: "1/3" },
];

const features = [
  {
    title: "Semantic matching",
    description:
      "Scores how well your experience aligns with the job description using Gemini embeddings, beyond exact keyword overlap.",
  },
  {
    title: "Skill-gap detection",
    description:
      "Surfaces the exact technical skills present in your resume and the ones missing from the role.",
  },
  {
    title: "AI suggestions",
    description:
      "Generates concrete, role-specific resume edits so you know what to highlight before you apply.",
  },
];

export default function Landing() {
  const { user } = useAuth();
  const { enterDemoMode } = useDemo();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7FB] text-[#14152B]">
      {/* Gradient hero + floating pill navbar */}
      <div
        className="pb-24"
        style={{
          background:
            "linear-gradient(135deg, #D8E3FF 0%, #E8EDFB 45%, #FBFBFE 100%)",
        }}
      >
        {/* Floating pill navbar */}
        <div className="pt-5 px-4 sm:px-8">
          <nav className="max-w-5xl mx-auto rounded-full bg-white/70 backdrop-blur-md border border-white/60 shadow-sm px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
            <Link to="/" className="flex items-center shrink-0">
              <img
                src={logoWordmark}
                alt="Matchly.ai"
                className="h-24 w-auto object-contain"
              />
            </Link>

            <div className="hidden md:flex items-center gap-1.5 text-sm">
              <Link
                to="/"
                className={`rounded-full px-4 py-2 font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand/40 ${
                  pathname === "/"
                    ? "bg-brand/10 text-brand"
                    : "text-ink hover:bg-brand/10 hover:text-brand"
                }`}
              >
                Home
              </Link>
              <a
                href="#how-it-works"
                className="rounded-full px-4 py-2 font-medium text-ink hover:bg-brand/10 hover:text-brand transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand/40"
              >
                How it works
              </a>
              <Link
                to="/careers"
                className={`rounded-full px-4 py-2 font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand/40 ${
                  pathname === "/careers"
                    ? "bg-brand/10 text-brand"
                    : "text-ink hover:bg-brand/10 hover:text-brand"
                }`}
              >
                Careers
              </Link>
              {user && (
                <Link
                  to="/dashboard"
                  className={`rounded-full px-4 py-2 font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand/40 ${
                    pathname === "/dashboard"
                      ? "bg-brand/10 text-brand"
                      : "text-ink hover:bg-brand/10 hover:text-brand"
                  }`}
                >
                  Dashboard
                </Link>
              )}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {user ? (
                <Link
                  to="/dashboard"
                  className="rounded-full bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark hover:scale-[1.02] hover:shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand/40"
                >
                  Go to dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="rounded-full px-3.5 py-2 text-sm font-medium text-ink hover:bg-brand/10 hover:text-brand transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand/40"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark hover:scale-[1.02] hover:shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand/40"
                  >
                    Sign up
                    <span aria-hidden="true">→</span>
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>

        {/* Hero */}
        <motion.section
          variants={heroContainer}
          initial="hidden"
          animate="visible"
          className="max-w-3xl mx-auto px-4 sm:px-8 pt-14 sm:pt-20 text-center"
        >
          <motion.p
            variants={heroItem}
            className="text-xs sm:text-sm font-medium tracking-wide text-[#3F2DD9]"
          >
            Built for developers switching into AI-backend roles
          </motion.p>

          <motion.h1
            variants={heroItem}
            className="mt-4 font-display font-semibold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-[#14152B] leading-[1.1]"
          >
            Know your real match score
            <br />
            before you{" "}
            <span className="font-serif italic font-normal text-[#3F2DD9]">
              hit apply
            </span>
          </motion.h1>

          <motion.p
            variants={heroItem}
            className="mt-5 text-base sm:text-lg text-[#5B5F79] max-w-xl mx-auto leading-relaxed"
          >
            Semantic resume-to-JD matching, explainable skill-gap detection, and
            AI-generated suggestions tailored to every role.
          </motion.p>

          <motion.div
            variants={heroItem}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <Link
              to="/register"
              className="rounded-lg bg-[#3F2DD9] px-6 py-3 text-sm font-medium text-white hover:bg-[#3F2DD9]/90 transition-colors"
            >
              Get started
            </Link>
            <button
              type="button"
              onClick={() => {
                enterDemoMode();
                navigate("/dashboard");
              }}
              className="rounded-lg border border-brand/30 bg-white px-6 py-3 text-sm font-medium text-brand hover:bg-brand/5 transition-colors"
            >
              View live demo
            </button>
            <a
              href="#how-it-works"
              className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-medium text-[#14152B] hover:bg-slate-50 transition-colors"
            >
              See how it works
            </a>
          </motion.div>
        </motion.section>
      </div>

      {/* Floating App Preview */}
      <motion.section
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.35, ease: "easeOut" }}
        className="max-w-4xl w-full mx-auto px-4 sm:px-8 -mt-14 relative z-10"
      >
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xl shadow-slate-900/5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
            <span className="text-xs font-medium uppercase tracking-wider text-[#5B5F79]">
              Match preview — Senior Python Backend Engineer
            </span>
            <span className="text-xs text-[#5B5F79]">Sample output</span>
          </div>

          <div className="grid sm:grid-cols-2 gap-8 items-center">
            <div className="flex justify-center">
              <ScoreRing score={78} />
            </div>

            <div className="space-y-4">
              <p className="text-sm font-medium text-[#14152B]">
                Skills progress
              </p>
              {previewSkills.map((skill) => (
                <div key={skill.name}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-800 capitalize">
                      {skill.name}
                    </span>
                    <span className="text-[#5B5F79]">
                      {skill.percent}% ({skill.count})
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#3F2DD9]"
                      style={{ width: `${skill.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.section>

      {/* Features Section */}
      <motion.section
        id="how-it-works"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="max-w-5xl w-full mx-auto px-4 sm:px-8 py-20"
      >
        <div className="grid gap-6 sm:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-slate-200/80 bg-white p-6"
            >
              <h2 className="font-display font-semibold text-lg text-[#14152B]">
                {feature.title}
              </h2>
              <p className="mt-2 text-sm text-[#5B5F79] leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </motion.section>

      <Footer />
    </div>
  );
}
