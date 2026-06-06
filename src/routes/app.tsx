import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { TopHeader } from "@/components/dashboard/TopHeader";
import { LeftSidebar } from "@/components/dashboard/LeftSidebar";
import { DailyTasksModule } from "@/components/dashboard/DailyTasksModule";
import { UpcomingEvents } from "@/components/dashboard/UpcomingEvents";
import { AcademicCalendar } from "@/components/dashboard/AcademicCalendar";
import { MobileTabBar } from "@/components/dashboard/MobileTabBar";

export const Route = createFileRoute("/app")({
  head: () => ({
    meta: [
      { title: "DisciPlan — Dashboard" },
      {
        name: "description",
        content:
          "An AI-powered Second Brain for students. Track deadlines, energy, and your critical path in one minimalist dashboard.",
      },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const [leftExpanded, setLeftExpanded] = useState(false);

  // Format today's date for display
  const formattedDate = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(new Date());

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-background text-foreground">
      <TopHeader />
      <div className="flex-1 flex min-h-0">
        <LeftSidebar
          expanded={leftExpanded}
          onToggle={() => setLeftExpanded((v) => !v)}
        />

        <main className="flex-1 overflow-y-auto no-scrollbar pb-20 md:pb-0">
          <div className="max-w-6xl mx-auto px-5 md:px-8 py-8 space-y-8">
            <header>
              <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                {formattedDate}
              </p>
              <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight mt-2 text-slate-800 leading-[1.05]">
                Good evening, Aria.
              </h1>
              <p className="text-muted-foreground mt-2 max-w-xl">
                Two deadlines crest tonight. Your energy reads steady — start with the highest tide
                first.
              </p>
            </header>

            {/* Dashboard Modules - Stacked Vertically */}
            <DailyTasksModule />

            <UpcomingEvents />

            <AcademicCalendar />
          </div>
        </main>
      </div>
      <MobileTabBar />
    </div>
  );
}
