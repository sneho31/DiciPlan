import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock,
  Check,
  BookOpen,
  Sparkles,
  Award,
  Users,
  MessageSquare,
  Send,
  HelpCircle,
  CheckCircle2,
  Calendar as CalendarIcon,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { useUserStats } from "@/hooks/useUserStats";
import { AcademicCalendar } from "./AcademicCalendar";
import { getDoubtsFor, addAnswer, type SectionDoubt, type SectionUser } from "@/data/mockSection";
import { comments as globalComments } from "@/data/mockBlog";
import { EventDialog } from "./EventDialog";

// Define default faculty tasks
interface FacultyTask {
  id: string;
  title: string;
  completed: boolean;
  type: "lecture" | "grading" | "doubts" | "personal" | "meeting";
  tag: string; // e.g. CSE 1115 - A
  time?: string;
  difficulty: "Hard" | "Medium" | "Easy";
}

const INITIAL_FACULTY_TASKS: FacultyTask[] = [
  { id: "ft-1", title: "Prepare OOP Lecture Slides (Inheritance & Interfaces)", completed: false, type: "lecture", tag: "CSE 1115 - A", time: "08:30 AM", difficulty: "Medium" },
  { id: "ft-2", title: "Grade OOP Assignment 2 scripts", completed: false, type: "grading", tag: "CSE 1115", time: "Today", difficulty: "Hard" },
  { id: "ft-3", title: "Review student doubts in section hub", completed: false, type: "doubts", tag: "CSE 1111 - R", time: "Flexible", difficulty: "Easy" },
  { id: "ft-4", title: "Hold Student Consultation / Office Hours", completed: false, type: "lecture", tag: "Office Hours", time: "11:00 AM - 01:00 PM", difficulty: "Medium" },
  { id: "ft-5", title: "Prepare Midterm Question Paper Draft", completed: false, type: "grading", tag: "CSE 3522", time: "Tomorrow", difficulty: "Hard" },
];

export function FacultyDashboard() {
  const { profile } = useUserStats();
  const [tasks, setTasks] = useState<FacultyTask[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("disciplan:faculty-tasks");
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch (e) {
          console.error("Error parsing faculty tasks from localStorage", e);
        }
      }
    }
    return INITIAL_FACULTY_TASKS;
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("disciplan:faculty-tasks", JSON.stringify(tasks));
    }
  }, [tasks]);

  const [energyLevel, setEnergyLevel] = useState<"Low" | "Medium" | "High">("Medium");
  const [selectedDoubt, setSelectedDoubt] = useState<SectionDoubt | null>(null);
  const [answerText, setAnswerText] = useState("");
  const [activeTab, setActiveTab] = useState<"today" | "doubts">("today");
  const [forceUpdate, setForceUpdate] = useState(0);

  // Active courses based on profile or fallback
  const teachingSections = useMemo(() => {
    if (profile.sections && profile.sections.length > 0) {
      return profile.sections.map((s) => {
        const parts = s.split("::");
        return { code: parts[0], section: parts[1] };
      });
    }
    // Fallback if none onboarded
    return [
      { code: "CSE 1115", section: "A" },
      { code: "CSE 1115", section: "B" },
      { code: "CSE 1111", section: "R" },
    ];
  }, [profile.sections]);

  // Retrieve doubts from teaching sections
  const doubtsList = useMemo(() => {
    const list: SectionDoubt[] = [];
    teachingSections.forEach((ts) => {
      const ds = getDoubtsFor(ts.code, ts.section);
      list.push(...ds);
    });
    return list;
  }, [teachingSections, forceUpdate]);

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleAnswerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoubt || !answerText.trim()) return;

    const facultyUser: SectionUser = {
      name: profile.name || "Professor",
      role: "faculty",
      initials: profile.name ? profile.name.split(" ").map(n => n[0]).join("").toUpperCase() : "PROF"
    };

    // Add answer using the mock db helper
    addAnswer(selectedDoubt.id, answerText.trim(), facultyUser, true);
    
    // Seed comment in mock blog database so comments count increments
    globalComments.push({
      id: `comm-${Date.now()}`,
      postId: selectedDoubt.id,
      parentId: null,
      body: answerText.trim(),
      author: facultyUser,
      createdAt: new Date(),
      upvotes: 1,
      downvotes: 0
    });

    toast.success("Answer posted and marked as verified!");
    setAnswerText("");
    setSelectedDoubt(null);
    setForceUpdate((prev) => prev + 1);
  };

  const completedCount = tasks.filter((t) => t.completed).length;
  const progressPercent = Math.round((completedCount / tasks.length) * 100);

  // Tides for faculty (grading progress or exam prep)
  const facultyTides = [
    { course: "CSE 1115 [A]", title: "OOP Assignment 2 Grading", progress: 65, total: 35, graded: 23, due: "Tomorrow" },
    { course: "CSE 1111 [R]", title: "C Quiz 1 Script Evaluation", progress: 100, total: 40, graded: 40, due: "Completed" },
    { course: "CSE 3522 [F]", title: "Midterm Question Upload", progress: 40, total: 5, graded: 2, due: "4 days left" },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Faculty Headers */}
      <header>
        <p className="text-[11px] uppercase tracking-[0.22em] text-rose-600 font-semibold">
          Faculty Hub · Spring 2026
        </p>
        <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight mt-2 text-slate-800 leading-[1.05]">
          Good evening, Prof. {profile.name.split(" ")[0]}.
        </h1>
        <p className="text-muted-foreground mt-2 max-w-xl text-sm font-medium">
          You have {teachingSections.length} active course sections. {doubtsList.length} student doubts are pending resolution in your hub.
        </p>
      </header>

      {/* Navigation tabs inside Dashboard */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab("today")}
          className={`pb-3 text-sm font-semibold tracking-tight transition-colors cursor-pointer mr-6 relative ${
            activeTab === "today" ? "text-slate-800" : "text-slate-400 hover:text-slate-600"
          }`}
        >
          Today's Teaching Agenda
          {activeTab === "today" && (
            <motion.div
              layoutId="dashboardTabLine"
              className="absolute bottom-0 inset-x-0 h-0.5 bg-rose-600"
            />
          )}
        </button>
        <button
          onClick={() => setActiveTab("doubts")}
          className={`pb-3 text-sm font-semibold tracking-tight transition-colors cursor-pointer relative ${
            activeTab === "doubts" ? "text-slate-800" : "text-slate-400 hover:text-slate-600"
          }`}
        >
          Doubt Q&A Hub ({doubtsList.length})
          {activeTab === "doubts" && (
            <motion.div
              layoutId="dashboardTabLine"
              className="absolute bottom-0 inset-x-0 h-0.5 bg-rose-600"
            />
          )}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "today" ? (
          <motion.div
            key="today-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            {/* Daily Agenda checklist */}
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-slate-800">
                    Teaching Checklist
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Your scheduled lectures, grading targets, and consultation blocks.
                  </p>
                </div>

                <div className="flex items-center gap-1 bg-slate-100/60 p-1 rounded-full border border-slate-200/40 shadow-sm self-start sm:self-auto">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 pl-3 pr-1">Priority</span>
                  {(["Low", "Medium", "High"] as const).map((level) => (
                    <button
                      key={level}
                      onClick={() => setEnergyLevel(level)}
                      className={`text-[10px] font-bold uppercase tracking-wider py-1.5 px-3.5 rounded-full transition-all cursor-pointer ${
                        energyLevel === level
                          ? "bg-slate-900 text-white shadow-sm"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
                <div className="flex items-center justify-between mb-5 flex-wrap gap-3 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4.5 h-4.5 text-rose animate-pulse" />
                    <span className="text-xs font-semibold text-slate-500">
                      {completedCount === tasks.length
                        ? "Great job! All teaching tasks for today are completed."
                        : `${tasks.length - completedCount} teaching tasks remaining.`}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-28 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        style={{ width: `${progressPercent}%` }}
                        className="h-full bg-gradient-to-r from-rose-500 to-amber-500 rounded-full transition-all duration-300"
                      />
                    </div>
                    <span className="text-xs font-bold font-display text-rose-600 tabular-nums">
                      {progressPercent}%
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  {tasks.map((task, idx) => (
                    <div
                      key={task.id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border transition-all duration-200 gap-4 ${
                        task.completed
                          ? "bg-slate-50/50 border-slate-200/40 opacity-60"
                          : "bg-white border-slate-200 hover:shadow-sm hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <span className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold font-mono bg-rose-50 border border-rose-100 text-rose-700">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className={`font-display text-sm font-bold tracking-tight ${
                            task.completed ? "line-through text-slate-400 font-medium" : "text-slate-800"
                          }`}>
                            {task.title}
                          </p>
                          <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400 font-semibold flex-wrap">
                            <span className="text-rose-600 font-bold uppercase tracking-wider">{task.tag}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                task.difficulty === "Hard" ? "bg-rose-500" :
                                task.difficulty === "Medium" ? "bg-amber-500" :
                                "bg-emerald-500"
                              }`} />
                              {task.difficulty}
                            </span>
                            {task.time && (
                              <>
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 text-slate-300" />
                                  {task.time}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => toggleTask(task.id)}
                        className={`text-[11px] font-bold px-4 py-1.5 rounded-full border transition-all cursor-pointer shadow-sm flex items-center justify-center gap-1.5 w-full sm:w-auto min-w-[120px] ${
                          task.completed
                            ? "bg-rose-600 border-transparent text-white"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{task.completed ? "Completed" : "Mark Done"}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Grading Tides / Teaching Tides */}
            <section className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-800">
                  Ongoing Tasks
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Track script evaluation, ongoing tasks, and grade submission progress for active sections.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {facultyTides.map((tide, idx) => (
                  <div
                    key={idx}
                    className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(0,0,0,0.01)] overflow-hidden flex flex-col justify-between h-48"
                  >
                    {/* Fill effect */}
                    <div
                      style={{ height: `${tide.progress}%` }}
                      className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-emerald-500/10 to-transparent transition-all duration-700"
                    />
                    <div className="relative z-10 flex items-start justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                        {tide.course}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {tide.due}
                      </span>
                    </div>

                    <div className="relative z-10 my-3">
                      <h3 className="font-display text-base font-bold text-slate-800 leading-tight">
                        {tide.title}
                      </h3>
                      <p className="text-[11px] text-slate-400 mt-1 font-semibold">
                        {tide.graded} of {tide.total} scripts completed
                      </p>
                    </div>

                    <div className="relative z-10 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Evaluation</span>
                      <span className="text-lg font-bold font-display text-emerald-600">{tide.progress}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </motion.div>
        ) : (
          <motion.div
            key="doubts-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            {/* Left doubts list */}
            <div className={selectedDoubt ? "lg:col-span-5 space-y-3" : "lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-4"}>
              {doubtsList.length === 0 ? (
                <div className="col-span-full py-16 text-center rounded-2xl border border-dashed border-slate-200 bg-white">
                  <p className="text-sm text-slate-400 font-medium">No pending doubts in your sections.</p>
                </div>
              ) : (
                doubtsList.map((doubt) => {
                  const replyCount = globalComments.filter((c) => c.postId === doubt.id).length;
                  const isSolved = globalComments.filter((c) => c.postId === doubt.id).some((c) => c.author.role === "faculty");
                  const isSelected = selectedDoubt?.id === doubt.id;

                  return (
                    <div
                      key={doubt.id}
                      onClick={() => setSelectedDoubt(doubt)}
                      className={`p-4 rounded-xl border bg-white shadow-sm hover:shadow-md cursor-pointer transition relative group ${
                        isSelected ? "border-rose-600 ring-1 ring-rose-600" : "border-slate-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-rose-600 uppercase tracking-wider bg-rose-50 px-2 py-0.5 rounded">
                          {doubt.courseCode} · Sec {doubt.section}
                        </span>
                        {isSolved && (
                          <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/50 uppercase tracking-wider">
                            <CheckCircle2 className="w-3 h-3" />
                            Solved
                          </span>
                        )}
                      </div>

                      <h4 className="font-display text-sm font-bold text-slate-800 mt-2.5 line-clamp-1 leading-snug">
                        {doubt.question}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {doubt.description}
                      </p>

                      <div className="flex items-center justify-between mt-4 pt-2 border-t border-slate-100 text-[10px] text-slate-400 font-semibold">
                        <span>By {doubt.author.name}</span>
                        <span>{replyCount} repl{replyCount === 1 ? "y" : "ies"}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Right side detail & answer pane */}
            {selectedDoubt && (
              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 md:p-6 shadow-sm space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-rose-500" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">
                        {selectedDoubt.courseCode} · Section {selectedDoubt.section}
                      </h4>
                      <p className="text-[10px] text-slate-400">Asked by {selectedDoubt.author.name}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedDoubt(null)}
                    className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <h3 className="font-display text-lg font-bold text-slate-850 leading-tight">
                    {selectedDoubt.question}
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 whitespace-pre-wrap leading-relaxed">
                    {selectedDoubt.description}
                  </p>
                </div>

                {/* Answers history for this doubt */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <h5 className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Responses</h5>
                  {globalComments.filter((c) => c.postId === selectedDoubt.id).length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No answers yet. Be the first to verify and reply.</p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto no-scrollbar">
                      {globalComments
                        .filter((c) => c.postId === selectedDoubt.id)
                        .map((reply) => (
                          <div key={reply.id} className="p-3 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                            <div className="flex items-center justify-between font-bold text-slate-700">
                              <span>{reply.author.name} ({reply.author.role})</span>
                              {reply.author.role === "faculty" && (
                                <span className="text-[9px] bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded border border-emerald-100 font-extrabold uppercase tracking-wider">
                                  Verified Faculty
                                </span>
                              )}
                            </div>
                            <p className="text-slate-600 mt-1 font-medium">{reply.body}</p>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                {/* Reply Form */}
                <form onSubmit={handleAnswerSubmit} className="space-y-3 pt-4 border-t border-slate-100">
                  <h5 className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Post Verified Answer</h5>
                  <textarea
                    required
                    rows={3}
                    placeholder="Type your official response here to clarify this doubt..."
                    value={answerText}
                    onChange={(e) => setAnswerText(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 resize-none font-semibold"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4.5 py-1.8 bg-rose-600 hover:bg-rose-700 text-white rounded-full text-xs font-bold transition shadow-sm cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Publish Answer
                    </button>
                  </div>
                </form>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Calendar Section adapted for Faculty */}
      <div className="border-t border-slate-100 pt-8">
        <AcademicCalendar />
      </div>

    </div>
  );
}

// Simple X icon replacement since Lucide may sometimes fail
function X({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  );
}
