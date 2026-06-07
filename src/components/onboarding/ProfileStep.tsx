import { useState } from "react";
import { ArrowRight, GraduationCap, School } from "lucide-react";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { getUniquePrograms } from "@/data/mockRoutine";
import { cn } from "@/lib/utils";
import type { ProfileData } from "./OnboardingFlow";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your full name."),
  department: z.string().min(1, "Select your department."),
  role: z.enum(["student", "faculty"]),
});

interface Props {
  initial: ProfileData;
  onSubmit: (data: ProfileData) => void;
}

export function ProfileStep({ initial, onSubmit }: Props) {
  const [name, setName] = useState(initial.name);
  const [department, setDepartment] = useState(initial.department);
  const [role, setRole] = useState<"student" | "faculty">(initial.role || "student");
  const [errors, setErrors] = useState<{ name?: string; department?: string; role?: string }>({});

  const programs = getUniquePrograms();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = schema.safeParse({ name, department, role });
    if (!result.success) {
      const fieldErrors: typeof errors = {};
      for (const issue of result.error.issues) {
        fieldErrors[issue.path[0] as "name" | "department" | "role"] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    onSubmit(result.data);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-8">
        <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-rose-600 font-medium">
          <span className="w-1 h-1 rounded-full bg-rose-600" />
          Step 1 of 2
        </span>
        <h1 className="mt-3 font-display text-3xl md:text-4xl tracking-tighter font-semibold leading-[1.05]">
          Tell us who you are
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          A few quick details to personalize your DisciPlan workspace.
        </p>
      </div>

      <div className="space-y-6">
        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">
            I am a...
          </Label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setRole("student")}
              className={cn(
                "flex flex-col items-center justify-center p-5 rounded-2xl border-2 text-center transition-all duration-300 gap-3 cursor-pointer",
                role === "student"
                  ? "border-rose-600 bg-rose-50/10 text-rose-600 shadow-sm"
                  : "border-black/5 hover:border-black/10 text-muted-foreground hover:bg-black/5 bg-white"
              )}
            >
              <GraduationCap className={cn("w-7 h-7 text-rose", role === "student" && "scale-110")} />
              <div>
                <p className="font-display font-bold text-sm text-ink leading-tight">Student</p>
                <p className="text-[10px] text-muted-foreground mt-1 max-w-[170px] leading-normal mx-auto">
                  Track tasks, study materials, project milestones, and collaborate with teams.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setRole("faculty")}
              className={cn(
                "flex flex-col items-center justify-center p-5 rounded-2xl border-2 text-center transition-all duration-300 gap-3 cursor-pointer",
                role === "faculty"
                  ? "border-rose-600 bg-rose-50/10 text-rose-600 shadow-sm"
                  : "border-black/5 hover:border-black/10 text-muted-foreground hover:bg-black/5 bg-white"
              )}
            >
              <School className={cn("w-7 h-7 text-rose", role === "faculty" && "scale-110")} />
              <div>
                <p className="font-display font-bold text-sm text-ink leading-tight">Faculty Member</p>
                <p className="text-[10px] text-muted-foreground mt-1 max-w-[170px] leading-normal mx-auto">
                  Manage teaching slots, track grading tides, publish announcements, and resolve student doubts.
                </p>
              </div>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="name" className="text-xs uppercase tracking-wider text-muted-foreground">
            Full name
          </Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Tanvir Rahman"
            className="h-11"
            autoFocus
          />
          {errors.name && <p className="text-xs text-rose-600">{errors.name}</p>}
        </div>

        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">
            Department
          </Label>
          <Select value={department} onValueChange={setDepartment}>
            <SelectTrigger className="h-11">
              <SelectValue placeholder="Select your program" />
            </SelectTrigger>
            <SelectContent>
              {programs.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.department && <p className="text-xs text-rose-600">{errors.department}</p>}
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <Button type="submit" className="h-11 px-6 bg-rose-600 hover:bg-rose-700 text-white">
          Continue
          <ArrowRight className="w-4 h-4 ml-1.5" />
        </Button>
      </div>
    </form>
  );
}
