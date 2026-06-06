import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useState } from "react";
import { tasks, progress, countdown, type Task } from "@/lib/dashboard-data";
import { EventDialog } from "./EventDialog";

const urgencyClass: Record<Task["urgency"], string> = {
  High: "bg-rose text-white",
  Med: "bg-amber-400 text-amber-950",
  Low: "bg-emerald-400 text-emerald-950",
};

function TideCard({ task }: { task: Task }) {
  const fill = progress(task);
  const fillPct = Math.round(fill * 100);

  return (
    <div className="relative shrink-0 w-64 h-72 rounded-2xl border border-border bg-card overflow-hidden shadow-[0_1px_0_rgba(0,0,0,0.02),0_8px_24px_-12px_rgba(0,0,0,0.08)]">
      {/* Rising fill — gradient only */}
      <motion.div
        initial={{ height: 0 }}
        animate={{ height: `${fillPct}%` }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-emerald-500/40 via-emerald-500/10 to-transparent"
      />

      {/* Content */}
      <div className="relative h-full p-5 flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {task.course}
          </span>
          <span
            className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-full ${urgencyClass[task.urgency]}`}
          >
            {task.urgency}
          </span>
        </div>

        <div>
          <h3 className="font-display text-xl font-semibold leading-tight">{task.title}</h3>
        </div>

        <div className="flex items-end justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Due in</p>
            <p className="font-display text-2xl font-semibold tabular-nums">{countdown(task.due)}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Progress</p>
            <p className="font-display text-2xl font-semibold tabular-nums text-emerald-600">{fillPct}%</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function UpcomingEvents() {
  const sorted = [...tasks].sort((a, b) => a.due.getTime() - b.due.getTime());
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <section>
      <div className="flex items-end justify-between mb-4 gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight">Upcoming Events</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Your next deadlines, ordered by what's due first.
          </p>
        </div>
        <button
          onClick={() => setDialogOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-rose text-white text-sm font-semibold hover:bg-rose/90 transition shadow-sm shadow-rose/20 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Event
        </button>
      </div>

      <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 -mx-1 px-1">
        {sorted.map((t) => (
          <TideCard key={t.id} task={t} />
        ))}
      </div>

      <EventDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </section>
  );
}
