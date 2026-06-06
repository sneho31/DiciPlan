export type Course = {
  code: string;
  name: string;
  color: string;
  accent: string;
};

export type Task = {
  id: string;
  title: string;
  course: string;
  due: Date;
  start: Date;
  urgency: "High" | "Med" | "Low";
};

export type CalEventType = "personal" | "team" | "deadline";
export type CalEvent = {
  id: string;
  title: string;
  date: Date;
  type: CalEventType;
};

export const courses: Course[] = [
  { code: "CSE 1115", name: "Object Oriented Programming", color: "bg-rose-500", accent: "bg-rose-500" },
  { code: "CSE 1111", name: "Structured Programming Language", color: "bg-amber-500", accent: "bg-amber-500" },
  { code: "CSE 1112", name: "Structured Prog. Lab", color: "bg-sky-500", accent: "bg-sky-500" },
  { code: "CSE 3522", name: "Database Mgmt. Sys. Lab", color: "bg-emerald-500", accent: "bg-emerald-500" },
];

export const syllabusByCourse: Record<string, string[]> = {
  "CSE 1115": ["Classes & Objects", "Inheritance", "Polymorphism", "Interfaces", "Exception Handling"],
  "CSE 1111": ["Variables & Types", "Control Flow", "Functions", "Pointers", "Structs & Files"],
  "CSE 1112": ["Lab Setup", "Loops & Arrays", "Recursion", "File I/O", "Final Lab Project"],
  "CSE 3522": ["SQL Basics", "Joins & Subqueries", "Normalization", "Transactions", "Lab Project"],
};

const now = new Date();
const d = (days: number, hours = 0) => {
  const x = new Date(now);
  x.setDate(x.getDate() + days);
  x.setHours(x.getHours() + hours);
  return x;
};

export const tasks: Task[] = [
  { id: "t1", title: "OOP Assignment 2 — Inheritance", course: "CSE 1115", start: d(-6), due: d(0, 6), urgency: "High" },
  { id: "t2", title: "C Programming Quiz", course: "CSE 1111", start: d(-2), due: d(1, 4), urgency: "High" },
  { id: "t3", title: "Lab Task 3 — Recursion", course: "CSE 1112", start: d(-4), due: d(2), urgency: "Med" },
  { id: "t4", title: "DB Lab — Joins Exercise", course: "CSE 3522", start: d(-1), due: d(4), urgency: "Med" },
  { id: "t5", title: "OOP Project Checkpoint", course: "CSE 1115", start: d(-3), due: d(6), urgency: "Low" },
  { id: "t6", title: "C Lab Final Submission", course: "CSE 1112", start: d(-1), due: d(8), urgency: "Low" },
];

export const calendarEvents: CalEvent[] = [
  { id: "c1", title: "OOP Assignment Due", date: d(0), type: "deadline" },
  { id: "c2", title: "Study Group — CSE 1111", date: d(0), type: "team" },
  { id: "c3", title: "Gym", date: d(0), type: "personal" },
  { id: "c4", title: "C Quiz", date: d(1), type: "deadline" },
  { id: "c5", title: "Lab Partner Sync", date: d(2), type: "team" },
  { id: "c6", title: "Coffee w/ Mira", date: d(3), type: "personal" },
  { id: "c7", title: "DB Lab Prep", date: d(3), type: "deadline" },
  { id: "c8", title: "OOP Project Standup", date: d(5), type: "team" },
  { id: "c9", title: "Doctor", date: d(7), type: "personal" },
  { id: "c10", title: "DBMS Lab Quiz", date: d(9), type: "deadline" },
  { id: "c11", title: "Hackathon", date: d(12), type: "team" },
  { id: "c12", title: "Reading", date: d(-2), type: "personal" },
];

export function progress(t: Task): number {
  const total = t.due.getTime() - t.start.getTime();
  const elapsed = Date.now() - t.start.getTime();
  return Math.max(0, Math.min(1, elapsed / total));
}

export function countdown(due: Date): string {
  const ms = due.getTime() - Date.now();
  if (ms <= 0) return "Due now";
  const h = Math.floor(ms / 3_600_000);
  const d = Math.floor(h / 24);
  if (d > 0) return `${d}d ${h % 24}h`;
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return `${h}h ${m}m`;
}
