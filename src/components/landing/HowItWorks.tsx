import { Inbox, Sparkles, Compass } from "lucide-react";
import { Reveal } from "./Reveal";

const steps = [
  {
    icon: Inbox,
    title: "Capture",
    body: "Drop in CTs, mid-terms, assignments and personal goals. No structure required.",
  },
  {
    icon: Sparkles,
    title: "Strategize",
    body: "DisciPlan reads syllabi, weighs dependencies and your energy curve.",
  },
  {
    icon: Compass,
    title: "Execute",
    body: "Wake up to a daily blueprint that re-plans itself when reality shifts.",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="py-20 md:py-28 border-y border-slate-200/60 bg-white/40">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <Reveal>
          <div className="max-w-2xl">
            <span className="text-[10px] uppercase tracking-[0.22em] text-rose-600 font-medium">
              How it works
            </span>
            <h2 className="font-display text-4xl md:text-5xl tracking-tighter font-semibold text-ink mt-3">
              Three movements. Zero overwhelm.
            </h2>
          </div>
        </Reveal>

        <div className="mt-14 grid md:grid-cols-3 gap-8 md:gap-12">
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.08}>
              <div className="relative">
                <span className="font-mono text-[11px] text-rose-600/80 tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="mt-4 grid place-items-center w-10 h-10 rounded-xl border border-slate-200 bg-white text-ink">
                  <s.icon className="w-4 h-4" />
                </div>
                <h3 className="font-display text-2xl tracking-tight text-ink mt-5">
                  {s.title}
                </h3>
                <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                  {s.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
