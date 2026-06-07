import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AnimatePresence } from "framer-motion";
import { ArrowLeft, Plus, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CourseRow, type RowState } from "./CourseRow";
import type { ProfileData } from "./OnboardingFlow";

import { useUserStats } from "@/hooks/useUserStats";

interface Props {
  profile: ProfileData;
  onBack: () => void;
}

let rid = 0;
const newRow = (): RowState => ({ id: `row-${++rid}-${Date.now()}` });

export function RoutineStep({ profile, onBack }: Props) {
  const navigate = useNavigate();
  const { updateProfile } = useUserStats();
  const [rows, setRows] = useState<RowState[]>([newRow()]);

  const takenCodes = profile.role === "faculty"
    ? []
    : rows.map((r) => r.courseCode).filter((c): c is string => Boolean(c));
  const filledCount = rows.filter((r) => r.courseCode && r.section).length;
  const lastRow = rows[rows.length - 1];
  const canAdd = Boolean(lastRow?.courseCode && lastRow?.section);

  const update = (id: string, next: RowState) =>
    setRows((rs) => rs.map((r) => (r.id === id ? next : r)));

  const remove = (id: string) =>
    setRows((rs) => {
      const filtered = rs.filter((r) => r.id !== id);
      return filtered.length ? filtered : [newRow()];
    });

  const finish = () => {
    const sectionKeys = rows
      .filter((r) => r.courseCode && r.section)
      .map((r) => `${r.courseCode}::${r.section}`);

    updateProfile({
      name: profile.name,
      role: profile.role,
      sections: sectionKeys,
    });

    toast.success(`Welcome, ${profile.name.split(" ")[0] || "friend"}!`, {
      description: `${filledCount} course${filledCount === 1 ? "" : "s"} added to your routine.`,
    });
    setTimeout(() => navigate({ to: "/app" }), 600);
  };

  return (
    <div>
      <div className="mb-8">
        <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-rose-600 font-medium">
          <span className="w-1 h-1 rounded-full bg-rose-600" />
          Step 2 of 2
        </span>
        <h1 className="mt-3 font-display text-3xl md:text-4xl tracking-tighter font-semibold leading-[1.05]">
          Build your class routine
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Search for a course, pick your section, and we'll fill in the rest from the UIU schedule.
        </p>
      </div>

      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {rows.map((row) => (
            <CourseRow
              key={row.id}
              row={row}
              takenCodes={takenCodes}
              canRemove={rows.length > 1 || Boolean(row.courseCode)}
              onChange={(next) => update(row.id, next)}
              onRemove={() => remove(row.id)}
            />
          ))}
        </AnimatePresence>
      </div>

      <div className="mt-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => setRows((rs) => [...rs, newRow()])}
          disabled={!canAdd}
          className="w-full h-11 border-dashed"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          Add more courses
        </Button>
      </div>

      <div className="mt-10 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </button>
        <Button
          type="button"
          onClick={finish}
          disabled={filledCount === 0}
          className="h-11 px-6 bg-rose-600 hover:bg-rose-700 text-white"
        >
          <Check className="w-4 h-4 mr-1.5" />
          Finish setup
        </Button>
      </div>
    </div>
  );
}
