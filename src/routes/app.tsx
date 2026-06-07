import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { TopHeader } from "@/components/dashboard/TopHeader";
import { LeftSidebar } from "@/components/dashboard/LeftSidebar";
import { DailyTasksModule } from "@/components/dashboard/DailyTasksModule";
import { UpcomingEvents } from "@/components/dashboard/UpcomingEvents";
import { AcademicCalendar } from "@/components/dashboard/AcademicCalendar";
import { MobileTabBar } from "@/components/dashboard/MobileTabBar";
import { useUserStats } from "@/hooks/useUserStats";
import { FacultyDashboard } from "@/components/dashboard/FacultyDashboard";
import { AdminDashboard } from "@/components/dashboard/AdminDashboard";
import { getGlobalAnnouncements } from "@/data/mockAdmin";
import { Megaphone } from "lucide-react";
import { z } from "zod";

const appSearchSchema = z.object({
  view: z.string().optional(),
});

export const Route = createFileRoute("/app")({
  validateSearch: (search) => appSearchSchema.parse(search),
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
  const { profile } = useUserStats();
  const search = Route.useSearch();

  // Load active global announcements
  const activeAnnouncements = useMemo(() => {
    const now = new Date();
    return getGlobalAnnouncements().filter((a) => {
      // Must be active
      if (!a.active) return false;
      
      // Respect targetAudience if specified
      if (a.targetAudience && a.targetAudience !== "all") {
        if (a.targetAudience !== profile.role) return false;
      }
      
      // Respect scheduledFor if specified
      if (a.scheduledFor && new Date(a.scheduledFor) > now) return false;
      
      return true;
    });
  }, [profile.role]);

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
        {profile.role !== "admin" && (
          <LeftSidebar
            expanded={leftExpanded}
            onToggle={() => setLeftExpanded((v) => !v)}
          />
        )}

        <main className="flex-1 overflow-y-auto no-scrollbar pb-20 md:pb-0">
          <div className={`mx-auto px-5 md:px-8 py-8 space-y-8 animate-in fade-in duration-300 ${profile.role === "admin" ? "max-w-7xl" : "max-w-6xl"}`}>
            {/* Global Announcements Alert Broadcast Banners */}
            {profile.role !== "admin" && activeAnnouncements.map((ann) => (
              <div
                key={ann.id}
                className="relative overflow-hidden rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 flex gap-3.5 items-start shadow-sm animate-in slide-in-from-top-4 duration-300"
              >
                <div className="p-2 rounded-xl bg-rose-500/10 text-rose-600">
                  <Megaphone className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-rose-800 tracking-tight">{ann.title}</h4>
                  <p className="text-[11px] text-rose-705 leading-relaxed mt-1 font-medium text-rose-700/95">{ann.content}</p>
                </div>
              </div>
            ))}

            {profile.role === "admin" ? (
              <AdminDashboard view={search.view || "overview"} />
            ) : profile.role === "faculty" ? (
              <FacultyDashboard />
            ) : (
              <div className="space-y-8">
                <header>
                  <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                    {formattedDate}
                  </p>
                  <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight mt-2 text-slate-800 leading-[1.05]">
                    Good evening, {profile.name ? profile.name.split(" ")[0] : "Aria"}.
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
            )}
          </div>
        </main>
      </div>
      {profile.role !== "admin" && <MobileTabBar />}
    </div>
  );
}
