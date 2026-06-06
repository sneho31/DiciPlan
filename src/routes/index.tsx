import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { IntelligenceHub } from "@/components/landing/IntelligenceHub";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Testimonials } from "@/components/landing/Testimonials";
import { WaitlistCTA } from "@/components/landing/WaitlistCTA";
import { Footer } from "@/components/landing/Footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DisciPlan — Your Academic Second Brain" },
      {
        name: "description",
        content:
          "Turn looming deadlines into a calm, daily blueprint. The AI-driven academic strategist for students who want control without burnout.",
      },
      { property: "og:title", content: "DisciPlan — Your Academic Second Brain" },
      {
        property: "og:description",
        content:
          "Turn looming deadlines into a calm, daily blueprint. The AI-driven academic strategist for students who want control without burnout.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-[#FCFCFD] text-ink antialiased overflow-x-hidden">
      <Navbar />
      <main>
        <Hero />
        <IntelligenceHub />
        <HowItWorks />
        <Testimonials />
        <WaitlistCTA />
      </main>
      <Footer />
    </div>
  );
}
