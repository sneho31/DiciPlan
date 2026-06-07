import { useEffect, useRef, useState, useMemo } from "react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import {
  X,
  CalendarIcon,
  Upload,
  Check,
  ChevronsUpDown,
  FileText,
  BookOpen,
  Sparkles,
} from "lucide-react";
import { courses, syllabusByCourse } from "@/lib/dashboard-data";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useUserStats } from "@/hooks/useUserStats";
import { getSectionsFor } from "@/data/mockRoutine";

export type EventType =
  | "CT"
  | "Assignment"
  | "Presentation"
  | "Personal"
  | "Lecture"
  | "Office Hours"
  | "Grading"
  | "Exam/Quiz"
  | "Meeting";
export type Priority = "Low" | "Med" | "High";

export type EventForm = {
  title: string;
  type: EventType;
  deadline: Date | null;
  time: string;
  effort: number;
  courseCode?: string;
  section?: string;
  syllabus?: string[];
  materialSource?: "file" | "book";
  files?: { name: string; size: number; progress: number }[];
  bookRef?: string;
  notes?: string;
  priority?: Priority;
};

const initial = (date: Date | null): EventForm => ({
  title: "",
  type: "CT",
  deadline: date,
  time: "23:59",
  effort: 3,
  courseCode: undefined,
  section: undefined,
  syllabus: [],
  materialSource: "file",
  files: [],
  bookRef: "",
  notes: "",
  priority: "Med",
});

export function EventDialog({
  open,
  onClose,
  initialDate = null,
}: {
  open: boolean;
  onClose: () => void;
  initialDate?: Date | null;
}) {
  const { profile } = useUserStats();
  const [form, setForm] = useState<EventForm>(initial(initialDate));
  const [success, setSuccess] = useState(false);
  const [coursePopoverOpen, setCoursePopoverOpen] = useState(false);

  const types = useMemo(() => {
    if (profile.role === "faculty") {
      return [
        { value: "Lecture" as EventType, label: "Lecture" },
        { value: "Office Hours" as EventType, label: "Office Hours" },
        { value: "Grading" as EventType, label: "Grading" },
        { value: "Exam/Quiz" as EventType, label: "Exam/Quiz" },
        { value: "Meeting" as EventType, label: "Meeting" },
        { value: "Personal" as EventType, label: "Personal" },
      ];
    }
    return [
      { value: "CT" as EventType, label: "CT" },
      { value: "Assignment" as EventType, label: "Assignment" },
      { value: "Presentation" as EventType, label: "Presentation" },
      { value: "Personal" as EventType, label: "Personal Goals" },
    ];
  }, [profile.role]);

  useEffect(() => {
    if (open) {
      const init = initial(initialDate);
      init.type = profile.role === "faculty" ? "Lecture" : "CT";
      setForm(init);
      setSuccess(false);
    }
  }, [open, initialDate, profile.role]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const set = <K extends keyof EventForm>(k: K, v: EventForm[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = () => {
    // eslint-disable-next-line no-console
    console.log("Generate Blueprint →", form);
    setSuccess(true);
    setTimeout(() => {
      onClose();
    }, 900);
  };

  const isCourseRequired =
    form.type === "CT" ||
    form.type === "Lecture" ||
    form.type === "Exam/Quiz" ||
    form.type === "Grading";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 grid place-items-center bg-foreground/30 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 240, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto no-scrollbar rounded-2xl bg-card shadow-2xl border border-border animate-in fade-in duration-300"
          >
            {/* Close */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 grid place-items-center w-8 h-8 rounded-full hover:bg-muted text-muted-foreground z-10 cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Success overlay */}
            <AnimatePresence>
              {success && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-20 grid place-items-center bg-card/95 backdrop-blur-sm"
                >
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 220, damping: 16 }}
                    className="flex flex-col items-center gap-3"
                  >
                    <div className="w-16 h-16 rounded-full bg-rose grid place-items-center text-white shadow-lg shadow-rose/30">
                      <Check className="w-7 h-7" strokeWidth={3} />
                    </div>
                    <p className="font-display text-xl font-semibold">Blueprint generated</p>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            <LayoutGroup>
              <motion.div layout className="p-8 space-y-7">
                {/* Title */}
                <motion.div layout>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground mb-2 font-bold">
                    New Event
                  </p>
                  <input
                    autoFocus
                    value={form.title}
                    onChange={(e) => set("title", e.target.value)}
                    placeholder="Midterm Prep, Lecture Slides..."
                    className="w-full bg-transparent border-0 outline-none font-display text-3xl md:text-4xl font-semibold tracking-tight placeholder:text-muted-foreground/40 text-slate-800"
                  />
                </motion.div>

                {/* Type segmented control */}
                <motion.div layout>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-2 font-bold">
                    Type
                  </p>
                  <div className="flex flex-wrap gap-1 p-1 rounded-2xl bg-muted/60 border border-border">
                    {types.map((t) => (
                      <button
                        key={t.value}
                        onClick={() => set("type", t.value)}
                        className={cn(
                          "px-4 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer",
                          form.type === t.value
                            ? "bg-foreground text-background shadow-sm"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </motion.div>

                {/* Conditional */}
                <motion.div layout className="space-y-4">
                  <AnimatePresence mode="wait">
                    {isCourseRequired && (
                      <motion.div
                        key="course-required"
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="space-y-4"
                      >
                        <div>
                          <Label>Course</Label>
                          <Popover open={coursePopoverOpen} onOpenChange={setCoursePopoverOpen}>
                            <PopoverTrigger asChild>
                              <button
                                className={cn(
                                  "w-full flex items-center justify-between px-4 py-3 rounded-xl border border-border bg-background text-sm hover:border-foreground/30 transition cursor-pointer font-medium",
                                  !form.courseCode && "text-muted-foreground",
                                )}
                              >
                                {form.courseCode
                                  ? `${form.courseCode} · ${courses.find((c) => c.code === form.courseCode)?.name}`
                                  : "Select a course…"}
                                <ChevronsUpDown className="w-4 h-4 opacity-50" />
                              </button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                              <Command>
                                <CommandInput placeholder="Search courses…" />
                                <CommandList>
                                  <CommandEmpty>No course found.</CommandEmpty>
                                  <CommandGroup>
                                    {courses.map((c) => (
                                      <CommandItem
                                        key={c.code}
                                        value={`${c.code} ${c.name}`}
                                        onSelect={() => {
                                          set("courseCode", c.code);
                                          set("syllabus", []);
                                          set("section", undefined);
                                          setCoursePopoverOpen(false);
                                        }}
                                        className="cursor-pointer"
                                      >
                                        <span className={cn("w-1 h-4 rounded-full mr-3", c.accent)} />
                                        <span className="font-semibold">{c.code}</span>
                                        <span className="text-muted-foreground ml-2">{c.name}</span>
                                        {form.courseCode === c.code && (
                                          <Check className="w-4 h-4 ml-auto" />
                                        )}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </div>

                        {form.courseCode && profile.role === "faculty" && (
                          <motion.div
                            layout
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                          >
                            <Label>Section</Label>
                            <div className="flex flex-wrap gap-2">
                              {getSectionsFor(form.courseCode).map((s) => {
                                const active = form.section === s;
                                return (
                                  <button
                                    key={s}
                                    type="button"
                                    onClick={() => set("section", s)}
                                    className={cn(
                                      "px-4 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer",
                                      active
                                        ? "bg-rose border-transparent text-white"
                                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                                    )}
                                  >
                                    Section {s}
                                  </button>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}

                        {form.courseCode && profile.role === "student" && (
                          <motion.div
                            layout
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                          >
                            <Label>Syllabus Coverage</Label>
                            <div className="rounded-xl border border-border bg-background p-3 space-y-1">
                              {(syllabusByCourse[form.courseCode] || []).map((topic) => {
                                const checked = form.syllabus?.includes(topic) ?? false;
                                return (
                                  <label
                                    key={topic}
                                    className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-muted/65 cursor-pointer transition"
                                  >
                                    <Checkbox
                                      checked={checked}
                                      onCheckedChange={(v) => {
                                        const cur = new Set(form.syllabus || []);
                                        if (v) cur.add(topic);
                                        else cur.delete(topic);
                                        set("syllabus", Array.from(cur));
                                      }}
                                    />
                                    <span className="text-sm">{topic}</span>
                                  </label>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}

                        <PrioritySelector value={form.priority} onChange={(p) => set("priority", p)} />
                      </motion.div>
                    )}

                    {form.type === "Assignment" && (
                      <motion.div
                        key="as"
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="space-y-4"
                      >
                        <div>
                          <Label>Material Source</Label>
                          <div className="inline-flex p-1 rounded-full bg-muted/60 border border-border">
                            {(
                              [
                                { v: "file", label: "File Upload", icon: FileText },
                                { v: "book", label: "Book Reference", icon: BookOpen },
                              ] as const
                            ).map((o) => (
                              <button
                                key={o.v}
                                onClick={() => set("materialSource", o.v)}
                                className={cn(
                                  "flex items-center gap-2 px-4 py-1.5 text-xs font-medium rounded-full transition",
                                  form.materialSource === o.v
                                    ? "bg-foreground text-background"
                                    : "text-muted-foreground hover:text-foreground",
                                )}
                              >
                                <o.icon className="w-3.5 h-3.5" />
                                {o.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {form.materialSource === "file" ? (
                          <FileUploadZone
                            files={form.files || []}
                            onAdd={(fs) => set("files", [...(form.files || []), ...fs])}
                          />
                        ) : (
                          <div>
                            <Label>Book Reference</Label>
                            <Textarea
                              value={form.bookRef}
                              onChange={(e) => set("bookRef", e.target.value)}
                              placeholder="Chapter 4, Problems 12–20"
                              rows={3}
                              className="resize-none"
                            />
                          </div>
                        )}

                        <PrioritySelector value={form.priority} onChange={(p) => set("priority", p)} />
                      </motion.div>
                    )}

                    {(form.type === "Presentation" || form.type === "Personal") && (
                      <motion.div
                        key="pp"
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="space-y-4"
                      >
                        <div>
                          <Label>Notes</Label>
                          <Textarea
                            value={form.notes}
                            onChange={(e) => set("notes", e.target.value)}
                            placeholder="Outline, goals, references…"
                            rows={4}
                            className="resize-none"
                          />
                        </div>
                        <PrioritySelector value={form.priority} onChange={(p) => set("priority", p)} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                {/* Universal: Deadline + Effort */}
                <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border">
                  <div className="pt-4">
                    <Label>Deadline</Label>
                    <div className="flex gap-2">
                      <Popover>
                        <PopoverTrigger asChild>
                          <button
                            className={cn(
                              "flex-1 flex items-center gap-2 px-3 py-2.5 rounded-xl border border-border bg-background text-sm hover:border-foreground/30 transition",
                              !form.deadline && "text-muted-foreground",
                            )}
                          >
                            <CalendarIcon className="w-4 h-4 opacity-60" />
                            {form.deadline
                              ? form.deadline.toLocaleDateString("en", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })
                              : "Pick date"}
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={form.deadline ?? undefined}
                            onSelect={(d) => set("deadline", d ?? null)}
                            initialFocus
                            className={cn("p-3 pointer-events-auto")}
                          />
                        </PopoverContent>
                      </Popover>
                      <input
                        type="time"
                        value={form.time}
                        onChange={(e) => set("time", e.target.value)}
                        className="w-28 px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:border-foreground/30"
                      />
                    </div>
                  </div>

                  <div className="pt-4">
                    <div className="flex items-center justify-between">
                      <Label className="!mb-0">Estimated Effort</Label>
                      <span className="text-xs font-medium text-muted-foreground tabular-nums">
                        {form.effort}/5
                      </span>
                    </div>
                    <div className="mt-3 px-1">
                      <Slider
                        value={[form.effort]}
                        min={1}
                        max={5}
                        step={1}
                        onValueChange={([v]) => set("effort", v)}
                      />
                      <div className="flex justify-between mt-2 text-[10px] text-muted-foreground">
                        <span>Light</span>
                        <span>Heavy</span>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Footer */}
                <motion.div layout className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                  <button
                    onClick={onClose}
                    className="px-5 py-2.5 rounded-full text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={!form.title.trim()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-rose text-white hover:bg-rose/90 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-sm shadow-rose/20"
                  >
                    <Sparkles className="w-4 h-4" />
                    Generate Blueprint
                  </button>
                </motion.div>
              </motion.div>
            </LayoutGroup>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-2",
        className,
      )}
    >
      {children}
    </p>
  );
}

function FileUploadZone({
  files,
  onAdd,
}: {
  files: { name: string; size: number; progress: number }[];
  onAdd: (f: { name: string; size: number; progress: number }[]) => void;
}) {
  const [drag, setDrag] = useState(false);
  const [items, setItems] = useState(files);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setItems(files), [files]);

  const handle = (fs: FileList | null) => {
    if (!fs) return;
    const arr = Array.from(fs).map((f) => ({ name: f.name, size: f.size, progress: 0 }));
    onAdd(arr);
    // Animate progress
    arr.forEach((entry) => {
      let p = 0;
      const id = setInterval(() => {
        p += 12 + Math.random() * 18;
        if (p >= 100) {
          p = 100;
          clearInterval(id);
        }
        setItems((cur) =>
          cur.map((it) => (it.name === entry.name ? { ...it, progress: p } : it)),
        );
      }, 120);
    });
  };

  return (
    <div>
      <Label>Upload Materials</Label>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          handle(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "rounded-xl border-2 border-dashed p-8 text-center cursor-pointer transition",
          drag ? "border-rose bg-rose/5" : "border-border hover:border-foreground/30",
        )}
      >
        <Upload className="w-6 h-6 mx-auto text-muted-foreground" />
        <p className="text-sm font-medium mt-3">Drop PDFs or images here</p>
        <p className="text-xs text-muted-foreground mt-1">or click to browse</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,image/*"
          className="hidden"
          onChange={(e) => handle(e.target.files)}
        />
      </div>

      {items.length > 0 && (
        <ul className="mt-3 space-y-2">
          {items.map((f) => (
            <li key={f.name} className="rounded-lg border border-border bg-background p-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-medium truncate">{f.name}</span>
                <span className="text-[10px] text-muted-foreground tabular-nums">
                  {Math.round(f.progress)}%
                </span>
              </div>
              <div className="h-1 rounded-full bg-muted overflow-hidden">
                <motion.div
                  animate={{ width: `${f.progress}%` }}
                  transition={{ ease: "linear" }}
                  className="h-full bg-rose"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PrioritySelector({
  value,
  onChange,
}: {
  value: Priority | undefined;
  onChange: (p: Priority) => void;
}) {
  return (
    <div>
      <Label>Priority</Label>
      <div className="inline-flex p-1 rounded-full bg-muted/60 border border-border">
        {(["Low", "Med", "High"] as Priority[]).map((p) => (
          <button
            key={p}
            onClick={() => onChange(p)}
            className={cn(
              "px-4 py-1.5 text-xs font-medium rounded-full transition",
              value === p
                ? p === "High"
                  ? "bg-rose text-white"
                  : "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}
