import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { StressGradientCard } from "./StressGradientCard";

export function Hero() {
  return (
    <section className="relative pt-32 md:pt-40 pb-20 md:pb-28 overflow-hidden">
      {/* atmospheric background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-[radial-gradient(50%_50%_at_50%_50%,rgba(244,63,94,0.10),transparent_70%)]" />
        <div className="absolute top-40 right-0 w-[500px] h-[500px] bg-[radial-gradient(50%_50%_at_50%_50%,rgba(244,63,94,0.08),transparent_70%)] blur-2xl" />
      </div>

      <div className="max-w-6xl mx-auto px-5 md:px-8 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/60 backdrop-blur px-3 py-1 text-xs text-muted-foreground"
          >
            <Sparkles className="w-3.5 h-3.5 text-rose-500" />
            Your Academic Second Brain
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="font-display mt-5 text-5xl md:text-6xl lg:text-7xl tracking-tighter font-semibold text-ink leading-[1.02]"
          >
            Turn looming deadlines into{" "}
            <span className="relative inline-block">
              <span className="relative z-10">calm, daily focus.</span>
              <span className="absolute inset-x-0 bottom-1 h-3 bg-rose-200/60 -z-0 blur-sm" />
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 text-lg text-muted-foreground max-w-xl leading-relaxed"
          >
            DisciPlan is the AI strategist that translates your CTs, mid-terms and assignments into a daily blueprint —
            paced to your energy, not your panic.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium px-5 py-3 shadow-lg shadow-rose-200 transition-all hover:-translate-y-0.5"
            >
              Sign Up
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-full border border-slate-300/80 bg-white/60 backdrop-blur text-ink text-sm font-medium px-5 py-3 hover:bg-white transition-colors"
            >
              See how it works
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <StressGradientCard />
        </motion.div>
      </div>
    </section>
  );
}
