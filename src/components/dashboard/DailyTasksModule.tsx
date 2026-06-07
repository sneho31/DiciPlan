import { motion } from "framer-motion";
import { Clock, Sparkles, Check, Target, BookOpen } from "lucide-react";
import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { tasks, calendarEvents, countdown } from "@/lib/dashboard-data";
import { encodeCourseCode } from "@/lib/blog";
import { useUserStats } from "@/hooks/useUserStats";
import { toast } from "sonner";

interface DailyTask {
  id: string;
  title: string;
  completed: boolean;
  type: "deadline" | "team" | "personal" | "general";
  tag?: string;
  time?: string;
  topic?: string;
  difficulty: "Hard" | "Medium" | "Easy";
}

const isSameDay = (date1: Date, date2: Date) => {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};

const generateDailyTasks = (studentEmail: string, studentSections: string[]): DailyTask[] => {
  const today = new Date();
  const list: DailyTask[] = [];

  // 1. Add tasks due today
  tasks.forEach((t) => {
    if (isSameDay(t.due, today)) {
      let topic = undefined;
      if (t.title.toLowerCase().includes("inheritance")) topic = "Inheritance";
      else if (t.title.toLowerCase().includes("recursion")) topic = "Recursion";
      
      list.push({
        id: `daily-task-${t.id}`,
        title: t.title,
        completed: false,
        type: "deadline",
        tag: t.course,
        time: countdown(t.due),
        topic: topic,
        difficulty: t.urgency === "High" ? "Hard" : t.urgency === "Med" ? "Medium" : "Easy",
      });
    }
  });

  // 2. Add calendar events for today
  calendarEvents.forEach((e) => {
    if (isSameDay(e.date, today)) {
      if (e.type === "deadline") return;
      
      let topic = undefined;
      let courseCode = e.type === "team" ? "Team" : "Personal";
      
      const lowerTitle = e.title.toLowerCase();
      if (lowerTitle.includes("cse 1111")) {
        topic = "Control Flow";
        courseCode = "CSE 1111";
      } else if (lowerTitle.includes("cse 1115")) {
        topic = "Inheritance";
        courseCode = "CSE 1115";
      } else if (lowerTitle.includes("cse 1112")) {
        topic = "Recursion";
        courseCode = "CSE 1112";
      } else if (lowerTitle.includes("cse 3522")) {
        topic = "SQL Basics";
        courseCode = "CSE 3522";
      }
      
      list.push({
        id: `daily-event-${e.id}`,
        title: e.type === "personal" ? `${e.title}` : `Study Sync: ${e.title}`,
        completed: false,
        type: e.type === "personal" ? "personal" : "team",
        tag: courseCode,
        time: "Today",
        topic: topic,
        difficulty: e.type === "team" ? "Medium" : "Easy",
      });
    }
  });

  // 3. Add prep tasks for tomorrow's deadlines
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tasks.forEach((t) => {
    if (isSameDay(t.due, tomorrow)) {
      let topic = undefined;
      if (t.title.toLowerCase().includes("quiz")) topic = "Control Flow";
      else if (t.title.toLowerCase().includes("recurs")) topic = "Recursion";

      list.push({
        id: `daily-prep-${t.id}`,
        title: `Prep for ${t.title}`,
        completed: false,
        type: "general",
        tag: t.course,
        time: "Tomorrow",
        topic: topic,
        difficulty: "Medium",
      });
    }
  });

  // 4. Add active exam/assignment tasks from the portal
  if (typeof window !== "undefined") {
    const storedExams = localStorage.getItem("disciplan:exams:db");
    if (storedExams) {
      try {
        const exams = JSON.parse(storedExams) as any[];
        const enrolledKeys = new Set(studentSections.map(s => s.toLowerCase().replace(/[^a-z0-9]/g, "")));
        
        exams.forEach((exam) => {
          const examKey = `${exam.courseCode}::${exam.section}`.toLowerCase().replace(/[^a-z0-9]/g, "");
          const isEnrolled = enrolledKeys.size === 0 || enrolledKeys.has(examKey);
          
          if (isEnrolled) {
            const hasSubmitted = exam.submissions?.some(
              (sub: any) => sub.studentEmail.toLowerCase().trim() === studentEmail.toLowerCase().trim()
            );
            
            list.push({
              id: `exam-task-${exam.id}`,
              title: `Submit ${exam.title}`,
              completed: !!hasSubmitted,
              type: "deadline",
              tag: exam.courseCode,
              time: exam.deadline ? `Due: ${exam.deadline.replace("T", " ")}` : "No deadline",
              difficulty: "Medium",
            });
          }
        });
      } catch (e) {
        console.error("Error parsing exams for daily tasks", e);
      }
    }
  }

  // 5. Default general task if list is short
  if (list.length < 3) {
    list.push({
      id: "daily-default-db",
      title: "Review SQL Basics for CSE 3522 Lab",
      completed: false,
      type: "general",
      tag: "CSE 3522",
      time: "Focus",
      topic: "SQL Basics",
      difficulty: "Medium",
    });
  }

  return list;
};

// Course-coordinated color themes for clean layout hierarchy
const courseThemes: Record<string, { 
  border: string; 
  checkedBg: string; 
  text: string; 
  badge: string; 
  numBg: string;
  practiceBtn: string;
  blogBtn: string;
  completeHover: string;
}> = {
  "CSE 1115": {
    border: "border-rose-100 hover:border-rose-300",
    checkedBg: "bg-rose shadow-rose/25",
    text: "text-rose-600",
    badge: "bg-rose/10 text-rose border-rose-200/20",
    numBg: "bg-rose-50/80 text-rose-700 border-rose-100",
    practiceBtn: "bg-rose/5 text-rose border-rose-200/50 hover:bg-rose/12 hover:border-rose hover:shadow-[0_2px_8px_-2px_rgba(224,49,49,0.08)]",
    blogBtn: "bg-sky-50/40 text-sky-700 border-sky-200/50 hover:bg-sky-100/50 hover:border-sky-400 hover:shadow-[0_2px_8px_-2px_rgba(2,132,199,0.08)]",
    completeHover: "hover:bg-rose/8 hover:text-rose hover:border-rose-300 hover:shadow-sm",
  },
  "CSE 1111": {
    border: "border-amber-100 hover:border-amber-300",
    checkedBg: "bg-amber-500 shadow-amber-500/25",
    text: "text-amber-600",
    badge: "bg-amber-500/10 text-amber-600 border-amber-200/20",
    numBg: "bg-amber-50/80 text-amber-700 border-amber-100",
    practiceBtn: "bg-amber-50/40 text-amber-700 border-amber-200/50 hover:bg-amber-100/40 hover:border-amber-500 hover:shadow-[0_2px_8px_-2px_rgba(245,158,11,0.08)]",
    blogBtn: "bg-sky-50/40 text-sky-700 border-sky-200/50 hover:bg-sky-100/50 hover:border-sky-400 hover:shadow-[0_2px_8px_-2px_rgba(2,132,199,0.08)]",
    completeHover: "hover:bg-amber-50 hover:text-amber-700 hover:border-amber-300 hover:shadow-sm",
  },
  "CSE 1112": {
    border: "border-sky-100 hover:border-sky-300",
    checkedBg: "bg-sky-500 shadow-sky-500/25",
    text: "text-sky-600",
    badge: "bg-sky-500/10 text-sky-600 border-sky-200/20",
    numBg: "bg-sky-50/80 text-sky-700 border-sky-100",
    practiceBtn: "bg-sky-50/40 text-sky-700 border-sky-200/50 hover:bg-sky-100/50 hover:border-sky-500 hover:shadow-[0_2px_8px_-2px_rgba(14,165,233,0.08)]",
    blogBtn: "bg-slate-50 text-slate-700 border-slate-200/60 hover:bg-slate-100 hover:border-slate-400 hover:shadow-sm",
    completeHover: "hover:bg-sky-50 hover:text-sky-700 hover:border-sky-300 hover:shadow-sm",
  },
  "CSE 3522": {
    border: "border-emerald-100 hover:border-emerald-300",
    checkedBg: "bg-emerald-500 shadow-emerald-500/25",
    text: "text-emerald-600",
    badge: "bg-emerald-500/10 text-emerald-600 border-emerald-200/20",
    numBg: "bg-emerald-50/80 text-emerald-700 border-emerald-100",
    practiceBtn: "bg-emerald-50/40 text-emerald-700 border-emerald-200/50 hover:bg-emerald-100/40 hover:border-emerald-500 hover:shadow-[0_2px_8px_-2px_rgba(16,185,129,0.08)]",
    blogBtn: "bg-sky-50/40 text-sky-700 border-sky-200/50 hover:bg-sky-100/50 hover:border-sky-400 hover:shadow-[0_2px_8px_-2px_rgba(2,132,199,0.08)]",
    completeHover: "hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 hover:shadow-sm",
  },
  "Team": {
    border: "border-emerald-100 hover:border-emerald-300",
    checkedBg: "bg-emerald-500 shadow-emerald-500/25",
    text: "text-emerald-600",
    badge: "bg-emerald-500/10 text-emerald-600 border-emerald-200/20",
    numBg: "bg-emerald-50/80 text-emerald-700 border-emerald-100",
    practiceBtn: "bg-emerald-50/40 text-emerald-700 border-emerald-200/50 hover:bg-emerald-100/40 hover:border-emerald-500 hover:shadow-[0_2px_8px_-2px_rgba(16,185,129,0.08)]",
    blogBtn: "bg-sky-50/40 text-sky-700 border-sky-200/50 hover:bg-sky-100/50 hover:border-sky-400 hover:shadow-[0_2px_8px_-2px_rgba(2,132,199,0.08)]",
    completeHover: "hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 hover:shadow-sm",
  },
  "Personal": {
    border: "border-sky-100 hover:border-sky-300",
    checkedBg: "bg-sky-500 shadow-sky-500/25",
    text: "text-sky-600",
    badge: "bg-sky-500/10 text-sky-600 border-sky-200/20",
    numBg: "bg-sky-50/80 text-sky-700 border-sky-100",
    practiceBtn: "bg-sky-50/40 text-sky-700 border-sky-200/50 hover:bg-sky-100/50 hover:border-sky-500 hover:shadow-[0_2px_8px_-2px_rgba(14,165,233,0.08)]",
    blogBtn: "bg-slate-50 text-slate-700 border-slate-200/60 hover:bg-slate-100 hover:border-slate-400 hover:shadow-sm",
    completeHover: "hover:bg-sky-50 hover:text-sky-700 hover:border-sky-300 hover:shadow-sm",
  },
  "Default": {
    border: "border-slate-200/70 hover:border-slate-300",
    checkedBg: "bg-slate-900 shadow-slate-900/25",
    text: "text-slate-600",
    badge: "bg-slate-100 text-slate-600 border-slate-200/20",
    numBg: "bg-slate-50 text-slate-600 border-slate-200/30",
    practiceBtn: "bg-slate-5 text-slate-750 border-slate-200/60 hover:bg-slate-100 hover:border-slate-400 hover:shadow-sm",
    blogBtn: "bg-slate-5 text-slate-750 border-slate-200/60 hover:bg-slate-100 hover:border-slate-400 hover:shadow-sm",
    completeHover: "hover:bg-slate-100 hover:text-slate-800 hover:border-slate-350 hover:shadow-sm",
  },
};

export function DailyTasksModule() {
  const { profile } = useUserStats();
  const studentEmail = profile?.email || "arif.khan@example.com";
  const studentSections = profile?.sections || [
    "CSE 1115::A",
    "CSE 1111::R",
    "CSE 1112::B",
    "CSE 3522::F"
  ];

  const [dailyTasks, setDailyTasks] = useState<DailyTask[]>([]);
  const [energyLevel, setEnergyLevel] = useState<"Low" | "Medium" | "High">("Medium");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const generated = generateDailyTasks(studentEmail, studentSections);
    try {
      const saved = localStorage.getItem("disciplan-daily-tasks");
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, boolean>;
        const mapped = generated.map((t) => ({
          ...t,
          completed: t.id.startsWith("exam-task-") ? t.completed : !!parsed[t.id],
        }));
        setDailyTasks(mapped);
      } else {
        setDailyTasks(generated);
      }
    } catch (e) {
      setDailyTasks(generated);
    }
    setIsMounted(true);
  }, [studentEmail, studentSections]);

  const toggleTask = (id: string) => {
    if (id.startsWith("exam-task-")) {
      toast.error("Please submit your file via the Course Exams & Assignments portal to complete this task!");
      return;
    }
    setDailyTasks((prev) => {
      const next = prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
      const savedState = next.reduce((acc, t) => {
        acc[t.id] = t.completed;
        return acc;
      }, {} as Record<string, boolean>);
      localStorage.setItem("disciplan-daily-tasks", JSON.stringify(savedState));
      return next;
    });
  };

  const totalTasks = dailyTasks.length;
  const completedCount = dailyTasks.filter((t) => t.completed).length;
  const progressPercent = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  // Energy-driven sorting:
  // - High: Hard -> Medium -> Easy
  // - Low: Easy -> Medium -> Hard
  // - Medium: Medium -> Hard -> Easy
  const sortedTasks = [...dailyTasks].sort((a, b) => {
    const weight = { Hard: 3, Medium: 2, Easy: 1 };
    if (energyLevel === "High") {
      return weight[b.difficulty] - weight[a.difficulty];
    } else if (energyLevel === "Low") {
      return weight[a.difficulty] - weight[b.difficulty];
    } else {
      const medWeight = (w: number) => (w === 2 ? 3 : w === 3 ? 2 : 1);
      return medWeight[b.difficulty] - medWeight[a.difficulty];
    }
  });

  if (!isMounted) return null;

  return (
    <section className="space-y-4">
      {/* Section Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-800">
            Today's Agenda
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Your personalized, auto-generated tasks for today.
          </p>
        </div>

        {/* Minimalist Energy Selector Bar */}
        <div className="flex items-center gap-1 bg-slate-100/60 p-1 rounded-full border border-slate-200/40 shadow-sm self-start sm:self-auto">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 pl-3 pr-1">Energy</span>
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

      {/* Main Checklist Card Container */}
      <div className="rounded-[1.25rem] border border-slate-200/80 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.015)]">
        
        {/* Completion Progress Bar */}
        <div className="flex items-center justify-between mb-5 flex-wrap gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4.5 h-4.5 text-rose animate-pulse" />
            <span className="text-sm font-medium text-slate-500">
              {completedCount === totalTasks 
                ? "All clear! Daily agenda completed successfully." 
                : `${totalTasks - completedCount} micro-task${totalTasks - completedCount > 1 ? "s" : ""} remaining.`}
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="w-28 h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-rose to-amber-500 rounded-full"
              />
            </div>
            <span className="text-sm font-bold font-display text-rose tabular-nums">
              {progressPercent}%
            </span>
          </div>
        </div>

        {/* 1-Column Checklist Container */}
        <div className="flex flex-col gap-2.5">
          {sortedTasks.map((task, index) => {
            const isCompleted = task.completed;
            const theme = courseThemes[task.tag || ""] || courseThemes["Default"];
            
            const cardStyle = isCompleted 
              ? "bg-slate-50/50 border-slate-200/40 opacity-60" 
              : `bg-white ${theme.border} hover:shadow-[0_8px_20px_-4px_rgba(0,0,0,0.03),0_6px_12px_-5px_rgba(0,0,0,0.02)] hover:-translate-y-[2px]`;

            const numBgStyle = isCompleted
              ? "bg-slate-100 text-slate-400 border-slate-200/20"
              : theme.numBg;

            return (
              <motion.div
                key={task.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border transition-all duration-300 ease-out gap-4 ${cardStyle}`}
              >
                {/* Left Side: Number, Title and Inline Small Metadata */}
                <div className="flex items-center gap-4 min-w-0 flex-1 w-full">
                  <span className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold border font-mono ${numBgStyle}`}>
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className={`font-display text-[17px] sm:text-lg font-bold tracking-tight transition-all leading-tight ${
                      isCompleted ? "line-through text-slate-400 font-medium" : "text-slate-800"
                    }`}>
                      {task.title}
                    </p>
                    
                    {/* Horizontal Small Text Metadata under the title */}
                    <div className="flex items-center gap-2 mt-1.5 text-[10px] text-slate-400 font-semibold flex-wrap">
                      <span className={`${isCompleted ? "text-slate-400" : theme.text} font-bold uppercase tracking-wider`}>
                        {task.tag}
                      </span>
                      <span>•</span>
                      
                      {/* Difficulty with a colored dot */}
                      <span className="flex items-center gap-1.5">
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
                            <Clock className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                            {task.time}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Side: Action Pills stacked above Mark Complete Button */}
                <div 
                  className="flex flex-col items-end gap-2 shrink-0 w-full sm:w-auto mt-2 sm:mt-0 pt-2 sm:pt-0 border-t border-slate-100/60 sm:border-t-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Top: Practice & Blog pill buttons */}
                  {task.topic && !isCompleted && task.tag && task.tag.startsWith("CSE") && (
                    <div className="flex items-center gap-2">
                      <Link
                        to="/courses/$courseCode"
                        params={{ courseCode: encodeCourseCode(task.tag || "") }}
                        search={{ tab: "practice", topic: task.topic }}
                        className={`text-[11px] font-bold px-3.5 py-1.5 rounded-full border transition-all duration-200 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex items-center gap-1.5 ${theme.practiceBtn}`}
                      >
                        <Target className="w-3.5 h-3.5" />
                        <span>Practice</span>
                      </Link>
                      <Link
                        to="/courses/$courseCode"
                        params={{ courseCode: encodeCourseCode(task.tag || "") }}
                        search={{ tab: "blogs", topic: task.topic }}
                        className={`text-[11px] font-bold px-3.5 py-1.5 rounded-full border transition-all duration-200 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex items-center gap-1.5 ${theme.blogBtn}`}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Blog</span>
                      </Link>
                    </div>
                  )}

                  {/* Bottom: Mark Complete / Completed Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleTask(task.id);
                    }}
                    aria-label={isCompleted ? "Mark incomplete" : "Mark complete"}
                    className={`text-[11px] font-bold px-4 py-1.5 rounded-full border transition-all duration-250 cursor-pointer shadow-sm flex items-center justify-center gap-1.5 w-full sm:w-auto min-w-[120px] ${
                      isCompleted
                        ? `${theme.checkedBg} text-white border-transparent hover:opacity-90 active:scale-95`
                        : `bg-white text-slate-700 border-slate-200 ${theme.completeHover} active:scale-95`
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{isCompleted ? "Completed" : "Mark Complete"}</span>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
