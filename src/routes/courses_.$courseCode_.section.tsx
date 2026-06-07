import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useState, useMemo, useEffect, useRef } from "react";
import {
  ArrowLeft,
  Megaphone,
  HelpCircle,
  MessageSquare,
  Send,
  CheckCircle2,
  Plus,
  ShieldCheck,
  X,
  MoreHorizontal,
  Image as ImageIcon,
  Calendar,
  Clock,
  GraduationCap,
  Users,
  Award,
  Activity,
  FileText,
  Edit,
  Trash2,
  Crown,
  CheckSquare,
  AlertTriangle,
  BookOpen,
  ClipboardList,
  Search,
  Flag
} from "lucide-react";
import { z } from "zod";
import { TopHeader } from "@/components/dashboard/TopHeader";
import { MobileTabBar } from "@/components/dashboard/MobileTabBar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ROUTINE_DATA } from "@/data/mockRoutine";
import { decodeCourseCode, encodeCourseCode, setMe } from "@/lib/blog";
import { comments as globalComments } from "@/data/mockBlog";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { CommentThread } from "@/components/blogs/CommentThread";
import { ReportModal } from "@/components/blogs/ReportModal";
import { RoleBadge } from "@/components/blogs/RoleBadge";
import { useUserStats } from "@/hooks/useUserStats";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  getAnnouncementsFor,
  addAnnouncement,
  deleteAnnouncement,
  togglePinAnnouncement,
  getDoubtsFor,
  addDoubt,
  getChatMessagesFor,
  sendChatMessage,
  getStudentsForSection,
  saveStudentsGrades,
  saveDoubtsToStorage,
  type SectionAnnouncement,
  type SectionDoubt,
  type ChatMessage,
  type SectionUser,
  type StudentGrades,
  type ProjectGrade
} from "@/data/mockSection";
import {
  getTeams,
  addTeam,
  deleteTeam,
  addMemberToTeam,
  leaveTeam,
  syncToDashboard,
  saveTeamsDb,
  type Team,
  type TeamMember
} from "@/data/mockTeams";

const sectionSearchSchema = z.object({
  section: z.string().optional(),
  tab: z.string().optional(),
  doubtId: z.string().optional(),
});

export const Route = createFileRoute("/courses_/$courseCode_/section")({
  validateSearch: (search) => sectionSearchSchema.parse(search),
  loader: ({ params }) => {
    const code = decodeCourseCode(params.courseCode);
    const offering = ROUTINE_DATA.find((c) => c.course_code === code);
    if (!offering) throw notFound();
    return { code, offering };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `DisciPlan — Section Hub — ${loaderData?.code ?? "Course"}` },
    ],
  }),
  component: CourseSectionPage,
});

// --- Exam/Assignment Portal Type Definitions & DB Helpers ---
export interface StudentSubmission {
  studentId: string;
  studentName: string;
  studentEmail: string;
  submittedFile: string;
  submittedAt: string; // ISO date string
  marksObtained?: number;
  maxMarks: number;
  feedback?: string;
  gradedAt?: string;
}

export interface ExamAssignment {
  id: string;
  courseCode: string;
  section: string;
  title: string;
  deadline: string; // ISO datetime local string "YYYY-MM-DDTHH:MM"
  questions: string;
  attachmentName?: string;
  maxMarks: number;
  submissions: StudentSubmission[];
  createdAt: string;
}

const LOCAL_STORAGE_EXAMS_KEY = "disciplan:exams:db";

export function getExams(): ExamAssignment[] {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(LOCAL_STORAGE_EXAMS_KEY);
  
  // Seed with beautiful demo exam events
  const deadlineTime = new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString().slice(0, 16); // 24 hours ago
  const sadiaSubmittedTime = new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(); // 28 hours ago (4 hours early)
  const arifSubmittedTime = new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(); // 20 hours ago (4 hours late)

  const demoExams: ExamAssignment[] = [
    {
      id: "demo-exam-1",
      courseCode: "CSE 1115",
      section: "A",
      title: "OOP Lab Assignment 3 - Polymorphism & Interfaces",
      deadline: deadlineTime,
      questions: "Implement a vehicle management system using Interface contracts. Create a Vehicle interface with start() and stop() methods, and implement it across Car, Bike, and Truck classes. Test polymorphic invocation inside a driver script.",
      attachmentName: "oop_lab3_spec.pdf",
      maxMarks: 20,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
      submissions: [
        {
          studentId: "011231002",
          studentName: "Sadia Rahman",
          studentEmail: "sadia@example.com",
          submittedFile: "sadia_oop_lab3.zip",
          submittedAt: sadiaSubmittedTime,
          marksObtained: 19.5,
          maxMarks: 20,
          feedback: "Excellent implementation of interfaces and overriding! Clear and clean code structures.",
          gradedAt: new Date(Date.now() - 1000 * 60 * 60 * 10).toISOString()
        },
        {
          studentId: "011231001",
          studentName: "Arif Khan",
          studentEmail: "arif.khan@example.com",
          submittedFile: "arif_submission_v2.zip",
          submittedAt: arifSubmittedTime,
          maxMarks: 20
        },
        {
          studentId: "011231010",
          studentName: "Aria Khan",
          studentEmail: "aria.khan@university.edu",
          submittedFile: "aria_submission_v2.zip",
          submittedAt: arifSubmittedTime,
          maxMarks: 20
        }
      ]
    },
    {
      id: "demo-exam-2",
      courseCode: "CSE 1115",
      section: "B",
      title: "OOP Assignment 2 - Exception Handling",
      deadline: deadlineTime,
      questions: "Create a custom exception class InvalidAgeException. Write a program that takes user age as input and throws this exception if the age is less than 18. Handle the exception using try-catch blocks.",
      attachmentName: "oop_assign2_spec.pdf",
      maxMarks: 15,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
      submissions: [
        {
          studentId: "011231008",
          studentName: "Shakib Al Hasan",
          studentEmail: "shakib.hasan@example.com",
          submittedFile: "shakib_assign2.zip",
          submittedAt: sadiaSubmittedTime,
          marksObtained: 14,
          maxMarks: 15,
          feedback: "Nice code style. Well done.",
          gradedAt: new Date(Date.now() - 1000 * 60 * 60 * 10).toISOString()
        }
      ]
    },
    {
      id: "demo-exam-3",
      courseCode: "CSE 3522",
      section: "F",
      title: "Database System Design - SQL Queries Lab",
      deadline: deadlineTime,
      questions: "Write SQL queries for the following requirements: (1) Find names of employees with salary > 50000, (2) Group employees by department and show average salary, (3) Perform inner join of Employee and Department tables.",
      attachmentName: "sql_lab_spec.pdf",
      maxMarks: 20,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
      submissions: [
        {
          studentId: "011231051",
          studentName: "Nusrat Imrose",
          studentEmail: "nusrat.imrose@example.com",
          submittedFile: "nusrat_sql.sql",
          submittedAt: sadiaSubmittedTime,
          marksObtained: 20,
          maxMarks: 20,
          feedback: "All queries are correct and optimized. Excellent work!",
          gradedAt: new Date(Date.now() - 1000 * 60 * 60 * 10).toISOString()
        }
      ]
    },
    {
      id: "demo-exam-4",
      courseCode: "CSE 1115",
      section: "A",
      title: "OOP Lab Assignment 2 - Class Hierarchies & Inheritance",
      deadline: new Date(Date.now() - 1000 * 60 * 60 * 240).toISOString().slice(0, 16),
      questions: "Design and implement a class hierarchy representing bank accounts. Create a base Account class with balance and account number, and subclasses SavingsAccount and CheckingAccount with specific rules. Override deposit() and withdraw() methods.",
      attachmentName: "oop_inheritance_spec.pdf",
      maxMarks: 15,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 280).toISOString(),
      submissions: [
        {
          studentId: "011231001",
          studentName: "Arif Khan",
          studentEmail: "arif.khan@example.com",
          submittedFile: "arif_oop_lab2.zip",
          submittedAt: new Date(Date.now() - 1000 * 60 * 60 * 242).toISOString(),
          marksObtained: 13.5,
          maxMarks: 15,
          feedback: "Great work on inheritance structures! You handled interest calculations correctly. Next time try to split driver code into another class file.",
          gradedAt: new Date(Date.now() - 1000 * 60 * 60 * 200).toISOString()
        },
        {
          studentId: "011231010",
          studentName: "Aria Khan",
          studentEmail: "aria.khan@university.edu",
          submittedFile: "aria_oop_lab2.zip",
          submittedAt: new Date(Date.now() - 1000 * 60 * 60 * 242).toISOString(),
          marksObtained: 13.5,
          maxMarks: 15,
          feedback: "Great work on inheritance structures! You handled interest calculations correctly. Next time try to split driver code into another class file.",
          gradedAt: new Date(Date.now() - 1000 * 60 * 60 * 200).toISOString()
        },
        {
          studentId: "011231002",
          studentName: "Sadia Rahman",
          studentEmail: "sadia@example.com",
          submittedFile: "sadia_oop_lab2.zip",
          submittedAt: new Date(Date.now() - 1000 * 60 * 60 * 243).toISOString(),
          marksObtained: 15,
          maxMarks: 15,
          feedback: "Perfect submission. Clean implementation and proper use of super keyword.",
          gradedAt: new Date(Date.now() - 1000 * 60 * 60 * 200).toISOString()
        }
      ]
    }
  ];

  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        let needsSync = false;

        // Upgrade check: seed demo-exam-4 if missing
        if (!parsed.some((e: any) => e.id === "demo-exam-4")) {
          parsed.push(demoExams.find(de => de.id === "demo-exam-4")!);
          needsSync = true;
        }

        // Upgrade check: add aria.khan to demo-exam-1 if missing
        const exam1 = parsed.find((e: any) => e.id === "demo-exam-1");
        if (exam1 && !exam1.submissions.some((s: any) => s.studentEmail === "aria.khan@university.edu")) {
          exam1.submissions.push({
            studentId: "011231010",
            studentName: "Aria Khan",
            studentEmail: "aria.khan@university.edu",
            submittedFile: "aria_submission_v2.zip",
            submittedAt: arifSubmittedTime,
            maxMarks: 20
          });
          needsSync = true;
        }

        if (needsSync) {
          localStorage.setItem(LOCAL_STORAGE_EXAMS_KEY, JSON.stringify(parsed));
          
          // Seed Arif's & Aria's grade in roster grades
          const key = "CSE 1115::A";
          const rosterKey = `disciplan:grades:${key}`;
          const rosterStored = localStorage.getItem(rosterKey);
          if (rosterStored) {
            try {
              const rosterList = JSON.parse(rosterStored) as any[];
              const newRosterList = rosterList.map((s) => {
                if (s.email.toLowerCase().trim() === "arif.khan@example.com" || s.email.toLowerCase().trim() === "aria.khan@university.edu") {
                  const grades = s.projectGrades ? [...s.projectGrades] : [];
                  const exists = grades.some(g => g.componentName.toLowerCase() === "oop lab assignment 2 - class hierarchies & inheritance");
                  if (!exists) {
                    grades.push({
                      componentName: "OOP Lab Assignment 2 - Class Hierarchies & Inheritance",
                      marksObtained: 13.5,
                      maxMarks: 15,
                      feedback: "Great work on inheritance structures! You handled interest calculations correctly. Next time try to split driver code into another class file."
                    });
                  }
                  return { ...s, projectGrades: grades };
                }
                return s;
              });
              localStorage.setItem(rosterKey, JSON.stringify(newRosterList));
            } catch (err) {}
          }
        }
        return parsed;
      }
    } catch (e) {
      console.error("Error parsing exams DB", e);
    }
  }

  localStorage.setItem(LOCAL_STORAGE_EXAMS_KEY, JSON.stringify(demoExams));
  
  // Also seed Sadia's, Arif's, and Aria's grades in mock student roster
  const key = "CSE 1115::A";
  const rosterKey = `disciplan:grades:${key}`;
  const rosterStored = localStorage.getItem(rosterKey);
  if (rosterStored) {
    try {
      const rosterList = JSON.parse(rosterStored) as any[];
      let updated = false;
      const newRosterList = rosterList.map((s) => {
        if (s.email.toLowerCase().trim() === "sadia@example.com") {
          const grades = s.projectGrades ? [...s.projectGrades] : [];
          const exists = grades.some(g => g.componentName.toLowerCase() === "oop lab assignment 3 - polymorphism & interfaces");
          if (!exists) {
            grades.push({
              componentName: "OOP Lab Assignment 3 - Polymorphism & Interfaces",
              marksObtained: 19.5,
              maxMarks: 20,
              feedback: "Excellent implementation of interfaces and overriding! Clear and clean code structures."
            });
            updated = true;
          }
          return { ...s, projectGrades: grades };
        }
        if (s.email.toLowerCase().trim() === "arif.khan@example.com" || s.email.toLowerCase().trim() === "aria.khan@university.edu") {
          const grades = s.projectGrades ? [...s.projectGrades] : [];
          const exists = grades.some(g => g.componentName.toLowerCase() === "oop lab assignment 2 - class hierarchies & inheritance");
          if (!exists) {
            grades.push({
              componentName: "OOP Lab Assignment 2 - Class Hierarchies & Inheritance",
              marksObtained: 13.5,
              maxMarks: 15,
              feedback: "Great work on inheritance structures! You handled interest calculations correctly. Next time try to split driver code into another class file."
            });
            updated = true;
          }
          return { ...s, projectGrades: grades };
        }
        return s;
      });
      if (updated) {
        localStorage.setItem(rosterKey, JSON.stringify(newRosterList));
      }
    } catch {}
  }

  return demoExams;
}

export function saveExams(exams: ExamAssignment[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LOCAL_STORAGE_EXAMS_KEY, JSON.stringify(exams));
}

export function getExamsForSection(courseCode: string, section: string): ExamAssignment[] {
  const cleanCode = courseCode.toLowerCase().replace(/\s+/g, "");
  const cleanSec = section.toLowerCase().trim();
  return getExams().filter(
    (e) => e.courseCode.toLowerCase().replace(/\s+/g, "") === cleanCode &&
           e.section.toLowerCase().trim() === cleanSec
  );
}

export function saveExamToDb(exam: ExamAssignment) {
  const all = getExams();
  const index = all.findIndex((e) => e.id === exam.id);
  if (index !== -1) {
    all[index] = exam;
  } else {
    all.push(exam);
  }
  saveExams(all);
}

function addFacultyGradingTask(courseCode: string, sectionName: string, title: string) {
  const INITIAL_FACULTY_TASKS = [
    { id: "ft-1", title: "Prepare OOP Lecture Slides (Inheritance & Interfaces)", completed: false, type: "lecture", tag: "CSE 1115 - A", time: "08:30 AM", difficulty: "Medium" },
    { id: "ft-2", title: "Grade OOP Assignment 2 scripts", completed: false, type: "grading", tag: "CSE 1115", time: "Today", difficulty: "Hard" },
    { id: "ft-3", title: "Review student doubts in section hub", completed: false, type: "doubts", tag: "CSE 1111 - R", time: "Flexible", difficulty: "Easy" },
    { id: "ft-4", title: "Hold Student Consultation / Office Hours", completed: false, type: "lecture", tag: "Office Hours", time: "11:00 AM - 01:00 PM", difficulty: "Medium" },
    { id: "ft-5", title: "Prepare Midterm Question Paper Draft", completed: false, type: "grading", tag: "CSE 3522", time: "Tomorrow", difficulty: "Hard" },
  ];
  
  if (typeof window === "undefined") return;
  const key = "disciplan:faculty-tasks";
  const stored = localStorage.getItem(key);
  let tasks = [];
  if (stored) {
    try {
      tasks = JSON.parse(stored);
    } catch (e) {
      tasks = [...INITIAL_FACULTY_TASKS];
    }
  } else {
    tasks = [...INITIAL_FACULTY_TASKS];
  }
  
  tasks.push({
    id: `ft-grading-${Date.now()}`,
    title: `Grade ${title} submissions`,
    completed: false,
    type: "grading",
    tag: `${courseCode} - ${sectionName}`,
    time: "Flexible",
    difficulty: "Medium"
  });
  
  localStorage.setItem(key, JSON.stringify(tasks));
}

export function getSubmissionTimingStatus(submittedAtStr: string, deadlineStr: string): { status: "early" | "late"; text: string } {
  const submittedAt = new Date(submittedAtStr);
  const deadline = new Date(deadlineStr);
  const diffMs = submittedAt.getTime() - deadline.getTime();
  
  if (diffMs <= 0) {
    return { status: "early", text: "Submitted early" };
  } else {
    const diffMins = Math.ceil(diffMs / (1000 * 60));
    if (diffMins < 60) {
      return { status: "late", text: `Submitted ${diffMins} min${diffMins > 1 ? "s" : ""} late` };
    }
    const diffHours = Math.ceil(diffMs / (1000 * 60 * 60));
    if (diffHours < 24) {
      return { status: "late", text: `Submitted ${diffHours} hour${diffHours > 1 ? "s" : ""} late` };
    }
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    return { status: "late", text: `Submitted ${diffDays} day${diffDays > 1 ? "s" : ""} late` };
  }
}

function CourseSectionPage() {
  const { code, offering: loaderOffering } = Route.useLoaderData();
  const search = Route.useSearch();
  const section = search.section;
  const navigate = useNavigate();

  const offering = useMemo(() => {
    if (section) {
      const found = ROUTINE_DATA.find((c) => c.course_code === code && c.section === section);
      if (found) return found;
    }
    return loaderOffering;
  }, [code, section, loaderOffering]);

  const { profile } = useUserStats();
  const [currentUserRole, setCurrentUserRole] = useState<"student" | "faculty">(profile.role || "student");
  const [forceUpdate, setForceUpdate] = useState(0);

  // Faculty Student Grades Database
  const students = useMemo(() => {
    return getStudentsForSection(code, offering.section);
  }, [code, offering.section, forceUpdate]);

  // Faculty Project Teams list
  const sectionTeams = useMemo(() => {
    return getTeams().filter(
      (t) => t.courseCode === code && (t.section === offering.section || !t.section)
    );
  }, [code, offering.section, forceUpdate]);

  // Find students not currently in any team for this course
  const studentsInTeams = useMemo(() => {
    const emails = new Set<string>();
    const courseTeams = getTeams().filter(t => t.courseCode === code);
    courseTeams.forEach(t => {
      t.members.forEach(m => {
        emails.add(m.email);
      });
    });
    return emails;
  }, [code, forceUpdate]);

  const unassignedStudents = useMemo(() => {
    return students.filter(s => !studentsInTeams.has(s.email));
  }, [students, studentsInTeams]);

  // Search/Filters
  const [studentSearchQuery, setStudentSearchQuery] = useState("");

  const filteredStudents = useMemo(() => {
    const q = studentSearchQuery.toLowerCase().trim();
    if (!q) return students;
    return students.filter(
      s => s.name.toLowerCase().includes(q) || s.id.includes(q) || s.email.toLowerCase().includes(q)
    );
  }, [students, studentSearchQuery]);

  // Modal Dialog states
  const [editingStudent, setEditingStudent] = useState<StudentGrades | null>(null);
  const [gradingTarget, setGradingTarget] = useState<{
    type: "member" | "team";
    targetId: string; // studentId or teamId
    name: string; // student name or team name
    email?: string; // student email (for member type)
  } | null>(null);
  const [isCreateTeamOpen, setIsCreateTeamOpen] = useState(false);

  // Edit Team form states
  const [editingTeamTarget, setEditingTeamTarget] = useState<Team | null>(null);
  const [editTeamName, setEditTeamName] = useState("");
  const [editTeamLeaderEmail, setEditTeamLeaderEmail] = useState("");
  const [editTeamMembersEmails, setEditTeamMembersEmails] = useState<string[]>([]);
  const [editSelectedUnassignedEmail, setEditSelectedUnassignedEmail] = useState("");

  const availableToEditAdd = useMemo(() => {
    if (!editingTeamTarget) return [];
    const currentTeamEmails = new Set(editTeamMembersEmails.map(e => e.trim().toLowerCase()));
    const originalTeamEmails = new Set(editingTeamTarget.members.map(m => m.email.trim().toLowerCase()));
    return students.filter(s => {
      const cleanEmail = s.email.trim().toLowerCase();
      if (currentTeamEmails.has(cleanEmail)) return false;
      const inAnyTeam = studentsInTeams.has(cleanEmail);
      const wasInOriginal = originalTeamEmails.has(cleanEmail);
      return !inAnyTeam || wasInOriginal;
    });
  }, [students, editTeamMembersEmails, editingTeamTarget, studentsInTeams]);

  // Forms states
  // 1. General student grades form
  const [editCtMarks, setEditCtMarks] = useState<string[]>(["", "", ""]);
  const [editMidMarks, setEditMidMarks] = useState("");
  const [editAttendance, setEditAttendance] = useState("");
  const [editStatus, setEditStatus] = useState<StudentGrades["overallStatus"]>("Steady");

  // 2. Project grade form
  const [gradeComponentName, setGradeComponentName] = useState("");
  const [gradeObtained, setGradeObtained] = useState("");
  const [gradeMax, setGradeMax] = useState("10");
  const [gradeFeedback, setGradeFeedback] = useState("");

  // Auto-populate project grade fields if a grade already exists for this component
  useEffect(() => {
    if (!gradingTarget) {
      return;
    }

    const compName = gradeComponentName.trim();
    if (!compName) {
      setGradeObtained("");
      setGradeMax("10");
      setGradeFeedback("");
      return;
    }

    const compNameLower = compName.toLowerCase();

    if (gradingTarget.type === "member") {
      const student = students.find(s => s.email.trim().toLowerCase() === gradingTarget.email?.trim().toLowerCase());
      const existing = student?.projectGrades?.find(
        g => g.componentName.toLowerCase() === compNameLower
      );
      if (existing) {
        setGradeObtained(existing.marksObtained.toString());
        setGradeMax(existing.maxMarks.toString());
        setGradeFeedback(existing.feedback || "");
      } else {
        setGradeObtained("");
        setGradeMax("10");
        setGradeFeedback("");
      }
    } else {
      // For team grading, lookup the first member's existing grade as a reference
      const team = sectionTeams.find(t => t.id === gradingTarget.targetId);
      if (team) {
        const firstMemberEmail = team.members.find(m => m.status === "accepted")?.email;
        if (firstMemberEmail) {
          const student = students.find(s => s.email.trim().toLowerCase() === firstMemberEmail.trim().toLowerCase());
          const existing = student?.projectGrades?.find(
            g => g.componentName.toLowerCase() === compNameLower
          );
          if (existing) {
            setGradeObtained(existing.marksObtained.toString());
            setGradeMax(existing.maxMarks.toString());
            setGradeFeedback(existing.feedback || "");
          } else {
            setGradeObtained("");
            setGradeMax("10");
            setGradeFeedback("");
          }
        }
      }
    }
  }, [gradeComponentName, gradingTarget, students, sectionTeams]);

  // 3. Manual team creation form
  const [newTeamName, setNewTeamName] = useState("");
  const [newTeamLeaderEmail, setNewTeamLeaderEmail] = useState("");
  const [newTeamMembersEmails, setNewTeamMembersEmails] = useState<string[]>([]);

  // --- Exam & Assignment Portal States ---
  // Form states for creating an exam
  const [isCreateExamOpen, setIsCreateExamOpen] = useState(false);
  const [newExamTitle, setNewExamTitle] = useState("");
  const [newExamDeadline, setNewExamDeadline] = useState("");
  const [newExamQuestions, setNewExamQuestions] = useState("");
  const [newExamAttachmentName, setNewExamAttachmentName] = useState("");
  const [newExamMaxMarks, setNewExamMaxMarks] = useState("20");

  // Form states for student submitting an assignment
  const [studentSubmissionFile, setStudentSubmissionFile] = useState("");

  // Key state variables to reset file inputs cleanly
  const [fileInputKey, setFileInputKey] = useState(0);
  const [studentSubInputKey, setStudentSubInputKey] = useState(0);

  // Edit Exam Modal States
  const [editingExamTarget, setEditingExamTarget] = useState<ExamAssignment | null>(null);
  const [editExamTitle, setEditExamTitle] = useState("");
  const [editExamDeadline, setEditExamDeadline] = useState("");
  const [editExamQuestions, setEditExamQuestions] = useState("");
  const [editExamAttachmentName, setEditExamAttachmentName] = useState("");
  const [editExamMaxMarks, setEditExamMaxMarks] = useState("20");
  const [editExamFileInputKey, setEditExamFileInputKey] = useState(0);

  const exams = useMemo(() => {
    return getExamsForSection(code, offering.section);
  }, [code, offering.section, forceUpdate]);

  const handleOpenEditExamModal = (exam: ExamAssignment) => {
    setEditingExamTarget(exam);
    setEditExamTitle(exam.title);
    setEditExamDeadline(exam.deadline || "");
    setEditExamQuestions(exam.questions || "");
    setEditExamAttachmentName(exam.attachmentName || "");
    setEditExamMaxMarks(exam.maxMarks.toString());
    setEditExamFileInputKey((k) => k + 1);
  };

  const handleEditExamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExamTarget) return;

    if (!editExamTitle.trim() || !editExamMaxMarks.trim()) {
      toast.error("Title and max marks are required.");
      return;
    }

    const updatedExam: ExamAssignment = {
      ...editingExamTarget,
      title: editExamTitle.trim(),
      deadline: editExamDeadline || new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString().slice(0, 16),
      questions: editExamQuestions.trim() || "No instructions provided.",
      attachmentName: editExamAttachmentName.trim() || undefined,
      maxMarks: Math.max(1, parseFloat(editExamMaxMarks) || 20)
    };

    saveExamToDb(updatedExam);
    setEditingExamTarget(null);
    setForceUpdate((f) => f + 1);
    toast.success(`Exam/Assignment "${updatedExam.title}" updated successfully!`);
  };

  const handleDeleteExamClick = (examId: string, title: string) => {
    if (confirm(`Are you sure you want to delete the Exam/Assignment "${title}"? This will delete all student submissions and grades.`)) {
      const all = getExams();
      const filtered = all.filter((e) => e.id !== examId);
      saveExams(filtered);
      
      setForceUpdate((f) => f + 1);
      toast.success(`Exam "${title}" deleted.`);
    }
  };

  const handleCreateExamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExamTitle.trim() || !newExamMaxMarks.trim()) {
      toast.error("Exam title and max marks are required.");
      return;
    }

    const examId = `exam-${Date.now()}`;
    const newExam: ExamAssignment = {
      id: examId,
      courseCode: code,
      section: offering.section,
      title: newExamTitle.trim(),
      deadline: newExamDeadline || new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString().slice(0, 16),
      questions: newExamQuestions.trim() || "No instructions provided.",
      attachmentName: newExamAttachmentName.trim() || undefined,
      maxMarks: Math.max(1, parseFloat(newExamMaxMarks) || 20),
      submissions: [],
      createdAt: new Date().toISOString()
    };

    saveExamToDb(newExam);
    addFacultyGradingTask(code, offering.section, newExam.title);

    // Reset fields
    setNewExamTitle("");
    setNewExamDeadline("");
    setNewExamQuestions("");
    setNewExamAttachmentName("");
    setNewExamMaxMarks("20");
    setIsCreateExamOpen(false);
    setForceUpdate((f) => f + 1);
    setFileInputKey((k) => k + 1);

    toast.success(`Exam/Assignment "${newExam.title}" created! Grading task added to dashboard.`);
  };

  const handleStudentSubmitAssignment = (e: React.FormEvent, examId: string) => {
    e.preventDefault();
    if (!studentSubmissionFile.trim()) {
      toast.error("Please specify a file name to upload.");
      return;
    }

    const exam = exams.find((x) => x.id === examId);
    if (!exam) {
      toast.error("Exam/Assignment not found.");
      return;
    }

    const emailToUse = profile.email || "arif.khan@example.com";
    const nameToUse = profile.name || "Arif Khan";
    const studentObj = students.find((s) => s.email.toLowerCase().trim() === emailToUse.toLowerCase().trim());
    const studentIdToUse = studentObj ? studentObj.id : "011231001";

    const updatedSubmissions = exam.submissions ? [...exam.submissions] : [];
    const existingIdx = updatedSubmissions.findIndex(
      (sub) => sub.studentEmail.toLowerCase().trim() === emailToUse.toLowerCase().trim()
    );

    const newSub: StudentSubmission = {
      studentId: studentIdToUse,
      studentName: nameToUse,
      studentEmail: emailToUse,
      submittedFile: studentSubmissionFile.trim(),
      submittedAt: new Date().toISOString(),
      maxMarks: exam.maxMarks
    };

    if (existingIdx !== -1) {
      const existing = updatedSubmissions[existingIdx];
      newSub.marksObtained = existing.marksObtained;
      newSub.feedback = existing.feedback;
      newSub.gradedAt = existing.gradedAt;
      updatedSubmissions[existingIdx] = newSub;
    } else {
      updatedSubmissions.push(newSub);
    }

    const updatedExam = { ...exam, submissions: updatedSubmissions };
    saveExamToDb(updatedExam);

    setStudentSubmissionFile("");
    setForceUpdate((f) => f + 1);
    setStudentSubInputKey((k) => k + 1);
    toast.success("Assignment submitted successfully!");
  };


  // Handler functions:
  // Open student editor
  const handleOpenStudentEditor = (s: StudentGrades) => {
    setEditingStudent(s);
    setEditCtMarks(s.ctMarks.map(m => m.toString()));
    setEditMidMarks(s.midMarks.toString());
    setEditAttendance(s.attendance.toString());
    setEditStatus(s.overallStatus);
  };

  // Submit student grades edit
  const handleStudentGradesSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    const updated = students.map((s) => {
      if (s.id === editingStudent.id) {
        return {
          ...s,
          ctMarks: editCtMarks.map(m => Math.max(0, parseFloat(m) || 0)),
          midMarks: Math.max(0, Math.min(30, parseFloat(editMidMarks) || 0)),
          attendance: Math.max(0, Math.min(100, parseInt(editAttendance) || 0)),
          overallStatus: editStatus
        };
      }
      return s;
    });

    saveStudentsGrades(code, offering.section, updated);
    setEditingStudent(null);
    setForceUpdate(f => f + 1);
    toast.success("Student details updated successfully!");
  };

  // Submit project grade
  const handleProjectGradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingTarget || !gradeComponentName.trim()) return;

    const maxM = Math.max(0, parseFloat(gradeMax) || 0);
    const obtM = Math.max(0, Math.min(maxM, parseFloat(gradeObtained) || 0));

    const newGrade: ProjectGrade = {
      componentName: gradeComponentName.trim(),
      marksObtained: obtM,
      maxMarks: maxM,
      feedback: gradeFeedback.trim() || undefined
    };

    console.log("Submitting Project Grade:", { gradingTarget, newGrade });

    if (gradingTarget.type === "member") {
      // Grade individual student
      const targetEmailClean = gradingTarget.email?.trim().toLowerCase();
      const updated = students.map((s) => {
        if (s.email.trim().toLowerCase() === targetEmailClean) {
          const grades = s.projectGrades ? [...s.projectGrades] : [];
          // Replace if exists, else append
          const existingIdx = grades.findIndex(g => g.componentName.toLowerCase() === newGrade.componentName.toLowerCase());
          if (existingIdx !== -1) {
            grades[existingIdx] = newGrade;
          } else {
            grades.push(newGrade);
          }
          return { ...s, projectGrades: grades };
        }
        return s;
      });
      saveStudentsGrades(code, offering.section, updated);
      toast.success(`Graded ${gradingTarget.name} for ${newGrade.componentName}!`);
    } else {
      // Grade entire team
      const team = sectionTeams.find(t => t.id === gradingTarget.targetId);
      if (!team) return;

      const memberEmailsClean = team.members
        .filter(m => m.status === "accepted")
        .map(m => m.email.trim().toLowerCase());

      const updated = students.map((s) => {
        if (memberEmailsClean.includes(s.email.trim().toLowerCase())) {
          const grades = s.projectGrades ? [...s.projectGrades] : [];
          const existingIdx = grades.findIndex(g => g.componentName.toLowerCase() === newGrade.componentName.toLowerCase());
          if (existingIdx !== -1) {
            grades[existingIdx] = newGrade;
          } else {
            grades.push(newGrade);
          }
          return { ...s, projectGrades: grades };
        }
        return s;
      });
      saveStudentsGrades(code, offering.section, updated);
      toast.success(`Graded entire Team "${gradingTarget.name}" for ${newGrade.componentName}!`);
    }

    setGradingTarget(null);
    setGradeComponentName("");
    setGradeObtained("");
    setGradeFeedback("");
    setForceUpdate(f => f + 1);
  };

  // Submit manual team creation
  const handleCreateTeamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim() || !newTeamLeaderEmail) {
      toast.error("Team name and leader are required.");
      return;
    }

    const leaderStudent = students.find(s => s.email.trim().toLowerCase() === newTeamLeaderEmail.trim().toLowerCase());
    if (!leaderStudent) return;

    // Create the team
    const createdTeam = addTeam(
      newTeamName.trim(),
      leaderStudent.name,
      leaderStudent.email,
      code,
      offering.title,
      newTeamMembersEmails,
      offering.section
    );

    // Make all members accepted immediately for faculty-created team
    createdTeam.members.forEach(m => {
      m.status = "accepted";
      const s = students.find(x => x.email.trim().toLowerCase() === m.email.trim().toLowerCase());
      if (s) {
        m.name = s.name;
      }
    });
    saveTeamsDb();

    // Reset states
    setNewTeamName("");
    setNewTeamLeaderEmail("");
    setNewTeamMembersEmails([]);
    setIsCreateTeamOpen(false);
    setForceUpdate(f => f + 1);
    toast.success(`Team "${createdTeam.teamName}" created successfully!`);
  };

  // Delete team
  const handleDeleteTeamClick = (teamId: string, teamName: string) => {
    if (confirm(`Are you sure you want to dissolve Team "${teamName}"?`)) {
      const deleted = deleteTeam(teamId);
      if (deleted) {
        toast.success(`Team "${teamName}" dissolved.`);
        setForceUpdate(f => f + 1);
      }
    }
  };

  // Open Edit Team Modal
  const handleOpenEditTeamModal = (team: Team) => {
    setEditingTeamTarget(team);
    setEditTeamName(team.teamName);
    setEditTeamLeaderEmail(team.leaderEmail);
    setEditTeamMembersEmails(team.members.map(m => m.email));
    setEditSelectedUnassignedEmail("");
  };

  // Remove member in Edit Modal state
  const handleRemoveMemberFromEditState = (emailToRemove: string) => {
    if (emailToRemove.trim().toLowerCase() === editTeamLeaderEmail.trim().toLowerCase()) {
      toast.error("Cannot remove the leader. Change the team leader first.");
      return;
    }
    setEditTeamMembersEmails(prev => prev.filter(email => email.trim().toLowerCase() !== emailToRemove.trim().toLowerCase()));
  };

  // Add member in Edit Modal state
  const handleAddMemberToEditState = () => {
    if (!editSelectedUnassignedEmail) return;
    
    const cleanEmail = editSelectedUnassignedEmail.trim().toLowerCase();
    if (editTeamMembersEmails.some(e => e.trim().toLowerCase() === cleanEmail)) {
      toast.error("Student is already a member of this team.");
      return;
    }

    setEditTeamMembersEmails(prev => [...prev, editSelectedUnassignedEmail]);
    setEditSelectedUnassignedEmail("");
  };

  // Submit Edit Team changes
  const handleEditTeamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeamTarget) return;

    if (!editTeamName.trim()) {
      toast.error("Team name is required.");
      return;
    }

    if (!editTeamLeaderEmail) {
      toast.error("Team leader is required.");
      return;
    }

    const teams = getTeams();
    const team = teams.find(t => t.id === editingTeamTarget.id);
    if (!team) {
      toast.error("Team not found.");
      return;
    }

    // Update basic details
    team.teamName = editTeamName.trim();

    // Find leader details
    const leaderStudent = students.find(s => s.email.trim().toLowerCase() === editTeamLeaderEmail.trim().toLowerCase());
    team.leaderEmail = editTeamLeaderEmail.trim();
    team.leaderName = leaderStudent ? leaderStudent.name : editTeamLeaderEmail.trim();

    // Build the new members list
    const existingMembersMap = new Map(team.members.map(m => [m.email.trim().toLowerCase(), m]));
    
    const updatedMembers = editTeamMembersEmails.map(email => {
      const cleanEmail = email.trim();
      const existing = existingMembersMap.get(cleanEmail.toLowerCase());
      if (existing) {
        if (cleanEmail.toLowerCase() === team.leaderEmail.toLowerCase()) {
          existing.name = team.leaderName;
        }
        return existing;
      }
      
      const student = students.find(s => s.email.trim().toLowerCase() === cleanEmail.toLowerCase());
      return {
        email: cleanEmail,
        name: student ? student.name : cleanEmail,
        status: "accepted",
        pendingTasks: []
      } as TeamMember;
    });

    team.members = updatedMembers;

    // Sync to dashboard & save
    syncToDashboard(team);

    setEditingTeamTarget(null);
    setForceUpdate(f => f + 1);
    toast.success(`Team "${team.teamName}" updated successfully!`);
  };

  const hasProject = (courseCode: string) => {
    const c = courseCode.toUpperCase().replace(/\s+/g, "");
    return c === "CSE1115" || c === "CSE1112" || c === "CSE3522";
  };

  // Sync role if profile.role changes
  useEffect(() => {
    if (profile.role) {
      setCurrentUserRole(profile.role);
    }
  }, [profile.role]);

  // Define Mock profiles for Arif Khan and course Faculty
  const studentUser: SectionUser = useMemo(() => ({
    name: profile.role === "student" ? profile.name : "Arif Khan",
    role: "student",
    initials: profile.role === "student" && profile.name 
      ? profile.name.split(" ").map(n => n[0]).join("").toUpperCase() 
      : "AK"
  }), [profile]);

  const facultyUser: SectionUser = useMemo(() => ({
    name: profile.role === "faculty" ? profile.name : offering.faculty_name,
    role: "faculty",
    initials: profile.role === "faculty" && profile.name 
      ? profile.name.split(" ").map(n => n[0]).join("").toUpperCase() 
      : offering.faculty_initial
  }), [offering, profile]);

  const activeUser = currentUserRole === "student" ? studentUser : facultyUser;

  // Sync ME profile for CommentThread
  useEffect(() => {
    setMe({
      name: activeUser.name,
      initials: activeUser.initials,
      role: activeUser.role as "student" | "faculty"
    });
  }, [activeUser]);

  // 1. Announcements state & sorting (pinned first, then chronological)
  const announcements = useMemo(() => {
    const raw = getAnnouncementsFor(code, offering.section);
    return [...raw].sort((a, b) => {
      const pinA = a.pinned ? 1 : 0;
      const pinB = b.pinned ? 1 : 0;
      if (pinA !== pinB) return pinB - pinA;
      return b.createdAt.getTime() - a.createdAt.getTime();
    });
  }, [code, offering.section, forceUpdate]);

  const [selectedAnnId, setSelectedAnnId] = useState<string | null>(null);

  // Reset selected announcement if it no longer exists
  useEffect(() => {
    if (selectedAnnId && !announcements.some((a) => a.id === selectedAnnId)) {
      setSelectedAnnId(null);
    }
  }, [announcements, selectedAnnId]);

  const [isAnnComposerOpen, setIsAnnComposerOpen] = useState(false);
  const [annTitle, setAnnTitle] = useState("");
  const [annContent, setAnnContent] = useState("");
  const [annImages, setAnnImages] = useState<string[]>([]);
  const annFileInputRef = useRef<HTMLInputElement | null>(null);

  // 2. Doubts Q&A state
  const doubts = useMemo(() => {
    return getDoubtsFor(code, offering.section);
  }, [code, offering.section, forceUpdate]);

  const [selectedDoubtId, setSelectedDoubtId] = useState<string | null>(search.doubtId || null);
  const [isDoubtReportOpen, setIsDoubtReportOpen] = useState(false);

  // Sync doubtId from search query parameters
  useEffect(() => {
    if (search.doubtId) {
      setSelectedDoubtId(search.doubtId);
    }
  }, [search.doubtId]);

  // Reset selected doubt if it no longer exists
  useEffect(() => {
    if (selectedDoubtId && !doubts.some((d) => d.id === selectedDoubtId)) {
      setSelectedDoubtId(null);
    }
  }, [doubts, selectedDoubtId]);

  const [isDoubtComposerOpen, setIsDoubtComposerOpen] = useState(false);
  const [doubtQuestion, setDoubtQuestion] = useState("");
  const [doubtDesc, setDoubtDesc] = useState("");
  const [doubtImages, setDoubtImages] = useState<string[]>([]);
  const doubtFileInputRef = useRef<HTMLInputElement | null>(null);

  // 3. Chat Room state
  const chatMessages = useMemo(() => {
    return getChatMessagesFor(code, offering.section);
  }, [code, offering.section, forceUpdate]);

  const [chatInputText, setChatInputText] = useState("");
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages]);

  // Handlers for image attachments
  const handleAnnImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      files.forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === "string") {
            setAnnImages((prev) => [...prev, reader.result]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleDoubtImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      files.forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === "string") {
            setDoubtImages((prev) => [...prev, reader.result]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeAnnImage = (idx: number) => {
    setAnnImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const removeDoubtImage = (idx: number) => {
    setDoubtImages((prev) => prev.filter((_, i) => i !== idx));
  };

  // Submit Handlers
  const handleAnnouncementSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;

    const newAnn = addAnnouncement(code, offering.section, annTitle.trim(), annContent.trim(), activeUser, annImages);
    setAnnTitle("");
    setAnnContent("");
    setAnnImages([]);
    setIsAnnComposerOpen(false);
    setSelectedAnnId(newAnn.id);
    setForceUpdate((f) => f + 1);
    toast.success("Announcement posted successfully!");
  };

  const handleDoubtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!doubtQuestion.trim() || !doubtDesc.trim()) return;

    const newDoubt = addDoubt(code, offering.section, doubtQuestion.trim(), doubtDesc.trim(), activeUser, doubtImages);
    setDoubtQuestion("");
    setDoubtDesc("");
    setDoubtImages([]);
    setIsDoubtComposerOpen(false);
    setSelectedDoubtId(newDoubt.id);
    setForceUpdate((f) => f + 1);
    toast.success("Your doubt has been posted!");
  };

  const handleChatSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInputText.trim()) return;

    sendChatMessage(code, offering.section, chatInputText.trim(), activeUser);
    setChatInputText("");
    setForceUpdate((f) => f + 1);
  };

  // Global comments counter helper
  const getCommentsCount = (postId: string) => {
    return globalComments.filter((c) => c.postId === postId).length;
  };

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-background text-foreground">
      <TopHeader />
      <main className="flex-1 overflow-y-auto no-scrollbar pb-20 md:pb-0">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
          
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              {currentUserRole === "faculty" ? (
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Courses
                </Link>
              ) : (
                <Link
                  to="/courses/$courseCode"
                  params={{ courseCode: encodeCourseCode(offering.course_code) }}
                  className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Course
                </Link>
              )}
              <div className="flex items-center gap-2 mt-4 flex-wrap">
                <span className="font-mono text-xs font-bold text-[#7d9b76]">{code}</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-900 text-white uppercase tracking-wider">
                  Section {offering.section}
                </span>
              </div>
              <h1 className="font-display text-3xl font-bold tracking-tight mt-1 text-slate-800">
                Section Hub Room
              </h1>
              <p className="text-xs text-slate-500 mt-1">Instructor: {offering.faculty_name} ({offering.faculty_initial})</p>
            </div>

            {/* Role Switcher */}
            <div className="flex flex-col gap-1 items-start sm:items-end">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                Test Role Switcher
              </span>
              <div className="inline-flex rounded-full border border-[#dce5d4] p-0.5 bg-[#faf8f3] shadow-sm">
                <button
                  onClick={() => {
                    setCurrentUserRole("student");
                    setForceUpdate((f) => f + 1); // trigger state sync for ME
                  }}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer",
                    currentUserRole === "student"
                      ? "bg-[#7d9b76] text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  Student
                </button>
                <button
                  onClick={() => {
                    setCurrentUserRole("faculty");
                    setForceUpdate((f) => f + 1); // trigger state sync for ME
                  }}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer",
                    currentUserRole === "faculty"
                      ? "bg-[#7d9b76] text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  Faculty
                </button>
              </div>
            </div>
          </div>

          {/* Tabs Container */}
          <div className="mt-8">
            <Tabs defaultValue={search.tab || "announcements"} className="space-y-5">
              <TabsList className="inline-flex h-9 items-center justify-start rounded-lg border border-[#dce5d4] p-0.5 bg-[#faf8f3] w-auto flex-wrap">
                <TabsTrigger
                  value="announcements"
                  className="inline-flex items-center gap-1.5 px-3 py-1 h-7 rounded-md text-xs font-semibold transition data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm text-slate-500 hover:text-slate-700 cursor-pointer"
                >
                  <Megaphone className="w-3.5 h-3.5" />
                  Announcements
                </TabsTrigger>
                <TabsTrigger
                  value="doubts"
                  className="inline-flex items-center gap-1.5 px-3 py-1 h-7 rounded-md text-xs font-semibold transition data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm text-slate-500 hover:text-slate-700 cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Ask Question
                </TabsTrigger>
                <TabsTrigger
                  value="chat"
                  className="inline-flex items-center gap-1.5 px-3 py-1 h-7 rounded-md text-xs font-semibold transition data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm text-slate-500 hover:text-slate-700 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Chat Room
                </TabsTrigger>
                <TabsTrigger
                  value="exams"
                  className="inline-flex items-center gap-1.5 px-3 py-1 h-7 rounded-md text-xs font-semibold transition data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm text-slate-500 hover:text-slate-700 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Exams & Assignments
                </TabsTrigger>
                {currentUserRole === "faculty" && (
                  <>
                    <TabsTrigger
                      value="schedule"
                      className="inline-flex items-center gap-1.5 px-3 py-1 h-7 rounded-md text-xs font-semibold transition data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm text-slate-500 hover:text-slate-700 cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      Tasks & Schedule
                    </TabsTrigger>
                    <TabsTrigger
                      value="students"
                      className="inline-flex items-center gap-1.5 px-3 py-1 h-7 rounded-md text-xs font-semibold transition data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm text-slate-500 hover:text-slate-700 cursor-pointer"
                    >
                      <GraduationCap className="w-3.5 h-3.5" />
                      Students & Grades
                    </TabsTrigger>
                    {hasProject(code) && (
                      <TabsTrigger
                        value="project-teams"
                        className="inline-flex items-center gap-1.5 px-3 py-1 h-7 rounded-md text-xs font-semibold transition data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm text-slate-500 hover:text-slate-700 cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5" />
                        Project Teams
                      </TabsTrigger>
                    )}
                  </>
                )}
              </TabsList>

              {/* 1. ANNOUNCEMENTS TAB */}
              <TabsContent value="announcements" className="mt-0 focus-visible:outline-none">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* Left Column: Announcements List */}
                  <div className={cn("space-y-4", selectedAnnId ? "lg:col-span-5" : "lg:col-span-12")}>
                    {/* Faculty composer */}
                    {currentUserRole === "faculty" && (
                      <div className="rounded-2xl border border-[#dce5d4] bg-[#faf8f3] p-4 shadow-sm">
                        <button
                          onClick={() => setIsAnnComposerOpen((prev) => !prev)}
                          className="flex items-center justify-between w-full font-display text-sm font-semibold text-slate-800 cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Plus className="w-4 h-4 text-[#7d9b76]" />
                            Create New Announcement
                          </span>
                          <span className="text-xs text-[#7d9b76] hover:underline">
                            {isAnnComposerOpen ? "Close Form" : "Open Form"}
                          </span>
                        </button>

                        <AnimatePresence>
                          {isAnnComposerOpen && (
                            <motion.form
                              onSubmit={handleAnnouncementSubmit}
                              initial={{ opacity: 0, height: 0, marginTop: 0 }}
                              animate={{ opacity: 1, height: "auto", marginTop: 12 }}
                              exit={{ opacity: 0, height: 0, marginTop: 0 }}
                              className="space-y-3 overflow-hidden pt-3 border-t border-slate-200/50"
                            >
                              <input
                                type="text"
                                required
                                placeholder="Announcement Title"
                                value={annTitle}
                                onChange={(e) => setAnnTitle(e.target.value)}
                                className="w-full h-9 px-3 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white"
                              />
                              <textarea
                                required
                                placeholder="Announcement content..."
                                rows={3}
                                value={annContent}
                                onChange={(e) => setAnnContent(e.target.value)}
                                className="w-full p-3 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white resize-none"
                              />
                              
                              {/* Attached Images Preview */}
                              {annImages.length > 0 && (
                                <div className="flex gap-2 flex-wrap py-2">
                                  {annImages.map((img, i) => (
                                    <div key={i} className="relative w-16 h-16 rounded-lg border border-slate-200 overflow-hidden bg-slate-50 shrink-0">
                                      <img src={img} className="w-full h-full object-cover" alt="Preview" />
                                      <button
                                        type="button"
                                        onClick={() => removeAnnImage(i)}
                                        className="absolute top-0.5 right-0.5 w-4 h-4 bg-slate-900/60 hover:bg-slate-900 text-white rounded-full grid place-items-center cursor-pointer"
                                      >
                                        <X className="w-2.5 h-2.5" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}

                              <div className="flex justify-between items-center pt-2">
                                <input
                                  type="file"
                                  ref={annFileInputRef}
                                  onChange={handleAnnImageUpload}
                                  accept="image/*"
                                  multiple
                                  className="hidden"
                                />
                                <button
                                  type="button"
                                  onClick={() => annFileInputRef.current?.click()}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold cursor-pointer transition"
                                >
                                  <ImageIcon className="w-3.5 h-3.5 text-[#7d9b76]" />
                                  Attach Images
                                </button>
                                <button
                                  type="submit"
                                  className="px-4 py-1.5 rounded-full bg-[#7d9b76] text-white text-xs font-semibold hover:bg-[#6b8865] transition cursor-pointer"
                                >
                                  Post Announcement
                                </button>
                              </div>
                            </motion.form>
                          )}
                        </AnimatePresence>
                      </div>
                    )}

                    {/* Announcement Cards List */}
                    {announcements.length === 0 ? (
                      <div className="text-center py-12 bg-white rounded-2xl border border-[#dce5d4] shadow-sm">
                        <p className="text-sm text-slate-500 font-medium">No announcements posted for this section yet.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {announcements.map((a) => {
                          const isSelected = selectedAnnId === a.id;
                          return (
                            <div
                              key={a.id}
                              onClick={() => setSelectedAnnId(a.id)}
                              className={cn(
                                "rounded-2xl border bg-white p-4 shadow-sm hover:border-[#7d9b76]/60 transition cursor-pointer relative group",
                                isSelected ? "border-[#7d9b76] ring-1 ring-[#7d9b76]" : "border-[#dce5d4]"
                              )}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5">
                                  {a.pinned && (
                                    <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200/50">
                                      Pinned
                                    </span>
                                  )}
                                  <span className="text-[10px] text-slate-400">
                                    {relativeTime(a.createdAt)}
                                  </span>
                                </div>

                                {/* 3-Dot menu for faculty */}
                                {currentUserRole === "faculty" && (
                                  <div onClick={(e) => e.stopPropagation()}>
                                    <DropdownMenu>
                                      <DropdownMenuTrigger className="h-6 w-6 grid place-items-center rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition cursor-pointer focus:outline-none">
                                        <MoreHorizontal className="w-3.5 h-3.5" />
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent align="end" className="w-40 bg-white border border-[#dce5d4]">
                                        <DropdownMenuItem
                                          onClick={() => {
                                            togglePinAnnouncement(a.id);
                                            setForceUpdate((f) => f + 1);
                                            toast.success(a.pinned ? "Announcement unpinned" : "Announcement pinned to top");
                                          }}
                                          className="text-xs font-semibold text-slate-700 focus:bg-slate-50 cursor-pointer"
                                        >
                                          <ShieldCheck className="w-4 h-4 mr-2 text-[#7d9b76]" />
                                          {a.pinned ? "Unpin" : "Pin to Top"}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() => {
                                            deleteAnnouncement(a.id);
                                            if (selectedAnnId === a.id) setSelectedAnnId(null);
                                            setForceUpdate((f) => f + 1);
                                            toast.success("Announcement deleted");
                                          }}
                                          className="text-xs font-semibold text-rose-600 focus:text-rose-700 focus:bg-rose-50 cursor-pointer"
                                        >
                                          <X className="w-4 h-4 mr-2" />
                                          Delete
                                        </DropdownMenuItem>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  </div>
                                )}
                              </div>

                              <div className="mt-2">
                                <h4 className="font-display text-sm font-bold text-slate-800 leading-tight">
                                  {a.title}
                                </h4>
                                <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                                  {a.content}
                                </p>
                              </div>

                              <div className="flex items-center justify-between gap-4 mt-3 pt-2.5 border-t border-slate-100/50 text-[10px] text-slate-400">
                                <span className="font-medium text-slate-600 flex items-center gap-1.5">By {a.author.initials} <RoleBadge role={a.author.role} name={a.author.name} /></span>
                                <div className="flex items-center gap-2">
                                  {a.images && a.images.length > 0 && (
                                    <span>{a.images.length} image{a.images.length === 1 ? "" : "s"}</span>
                                  )}
                                  <span>{getCommentsCount(a.id)} comment{getCommentsCount(a.id) === 1 ? "" : "s"}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Right Column: Selected Announcement details & comments */}
                  {selectedAnnId && (
                    <div className="lg:col-span-7 bg-white rounded-2xl border border-[#dce5d4] p-5 md:p-6 shadow-sm space-y-6">
                      {(() => {
                        const ann = announcements.find((a) => a.id === selectedAnnId);
                        if (!ann) return <p className="text-sm text-slate-400 py-6 text-center">Select an announcement to view details.</p>;
                        return (
                          <>
                            {/* Detail header */}
                            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100 flex-wrap">
                              <div className="flex items-center gap-3">
                                <span className="grid place-items-center w-8 h-8 rounded-lg bg-[#a8c0a0]/20 text-[#7d9b76] text-xs font-bold shrink-0">
                                  {ann.author.initials}
                                </span>
                                <div>
                                  <h3 className="text-sm font-bold text-slate-800 leading-tight">
                                    {ann.author.name}
                                  </h3>
                                  <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1 flex-wrap">
                                    <RoleBadge role={ann.author.role} name={ann.author.name} />
                                    <span>· {ann.createdAt.toLocaleString()}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                {ann.pinned && (
                                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200/50">
                                    Pinned
                                  </span>
                                )}
                                <button
                                  onClick={() => setSelectedAnnId(null)}
                                  className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {/* Details Content */}
                            <div>
                              <h2 className="font-display text-xl font-bold text-slate-800 leading-snug">
                                {ann.title}
                              </h2>
                              <p className="text-sm text-slate-600 mt-3 whitespace-pre-wrap leading-relaxed">
                                {ann.content}
                              </p>

                              {/* Attachment Images */}
                              {ann.images && ann.images.length > 0 && (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4">
                                  {ann.images.map((img, i) => (
                                    <div
                                      key={i}
                                      onClick={() => {
                                        const w = window.open();
                                        w?.document.write(`<img src="${img}" style="max-width:100%; max-height:100vh; display:block; margin:auto;" />`);
                                      }}
                                      className="aspect-video rounded-xl border border-slate-100 overflow-hidden cursor-pointer bg-slate-50 aspect-video group"
                                    >
                                      <img src={img} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" alt="Attachment" />
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Embedded Comments Thread */}
                            <div className="pt-6 border-t border-slate-100">
                              <CommentThread postId={ann.id} />
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* 2. ASK QUESTION TAB */}
              <TabsContent value="doubts" className="mt-0 focus-visible:outline-none">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* Left Column: Doubts list */}
                  <div className={cn("space-y-4", selectedDoubtId ? "lg:col-span-5" : "lg:col-span-12")}>
                    {/* Student composer */}
                    {currentUserRole === "student" && (
                      <div className="rounded-2xl border border-[#dce5d4] bg-[#faf8f3] p-4 shadow-sm">
                        <button
                          onClick={() => setIsDoubtComposerOpen((prev) => !prev)}
                          className="flex items-center justify-between w-full font-display text-sm font-semibold text-slate-800 cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Plus className="w-4 h-4 text-[#7d9b76]" />
                            Ask a Doubt / Question
                          </span>
                          <span className="text-xs text-[#7d9b76] hover:underline">
                            {isDoubtComposerOpen ? "Close Form" : "Open Form"}
                          </span>
                        </button>

                        <AnimatePresence>
                          {isDoubtComposerOpen && (
                            <motion.form
                              onSubmit={handleDoubtSubmit}
                              initial={{ opacity: 0, height: 0, marginTop: 0 }}
                              animate={{ opacity: 1, height: "auto", marginTop: 12 }}
                              exit={{ opacity: 0, height: 0, marginTop: 0 }}
                              className="space-y-3 overflow-hidden pt-3 border-t border-slate-200/50"
                            >
                              <input
                                type="text"
                                required
                                placeholder="What is your doubt about? (e.g. Memory leaks in constructor)"
                                value={doubtQuestion}
                                onChange={(e) => setDoubtQuestion(e.target.value)}
                                className="w-full h-9 px-3 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white"
                              />
                              <textarea
                                required
                                placeholder="Explain your question in detail here. What code blocks or edge cases are you struggling with?"
                                rows={3}
                                value={doubtDesc}
                                onChange={(e) => setDoubtDesc(e.target.value)}
                                className="w-full p-3 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white resize-none"
                              />

                              {/* Images Previews */}
                              {doubtImages.length > 0 && (
                                <div className="flex gap-2 flex-wrap py-2">
                                  {doubtImages.map((img, i) => (
                                    <div key={i} className="relative w-16 h-16 rounded-lg border border-slate-200 overflow-hidden bg-slate-50 shrink-0">
                                      <img src={img} className="w-full h-full object-cover" alt="Preview" />
                                      <button
                                        type="button"
                                        onClick={() => removeDoubtImage(i)}
                                        className="absolute top-0.5 right-0.5 w-4 h-4 bg-slate-900/60 hover:bg-slate-900 text-white rounded-full grid place-items-center cursor-pointer"
                                      >
                                        <X className="w-2.5 h-2.5" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}

                              <div className="flex justify-between items-center pt-2">
                                <input
                                  type="file"
                                  ref={doubtFileInputRef}
                                  onChange={handleDoubtImageUpload}
                                  accept="image/*"
                                  multiple
                                  className="hidden"
                                />
                                <button
                                  type="button"
                                  onClick={() => doubtFileInputRef.current?.click()}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold cursor-pointer transition"
                                >
                                  <ImageIcon className="w-3.5 h-3.5 text-[#7d9b76]" />
                                  Attach Images
                                </button>
                                <button
                                  type="submit"
                                  className="px-4 py-1.5 rounded-full bg-[#7d9b76] text-white text-xs font-semibold hover:bg-[#6b8865] transition cursor-pointer"
                                >
                                  Post Question
                                </button>
                              </div>
                            </motion.form>
                          )}
                        </AnimatePresence>
                      </div>
                    )}

                    {/* Doubts list cards */}
                    {doubts.length === 0 ? (
                      <div className="text-center py-12 bg-white rounded-2xl border border-[#dce5d4] shadow-sm">
                        <p className="text-sm text-slate-500 font-medium">No doubts posted for this section yet.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {doubts.map((d) => {
                          const isSelected = selectedDoubtId === d.id;
                          const count = getCommentsCount(d.id);
                          const hasSolved = globalComments.filter(c => c.postId === d.id).some(c => c.isVerified || c.author.role === "faculty");

                          return (
                            <div
                              key={d.id}
                              onClick={() => setSelectedDoubtId(d.id)}
                              className={cn(
                                "rounded-2xl border bg-white p-4 shadow-sm hover:border-[#7d9b76]/60 transition cursor-pointer relative",
                                isSelected ? "border-[#7d9b76] ring-1 ring-[#7d9b76]" : "border-[#dce5d4]"
                              )}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] text-slate-400">
                                  {relativeTime(d.createdAt)}
                                </span>
                                {hasSolved && (
                                  <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/50 uppercase tracking-wider">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                    Solved
                                  </span>
                                )}
                              </div>

                              <div className="mt-2">
                                <h4 className="font-display text-sm font-bold text-slate-800 leading-tight">
                                  {d.question}
                                </h4>
                                <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                                  {d.description}
                                </p>
                              </div>

                              <div className="flex items-center justify-between gap-4 mt-3 pt-2.5 border-t border-slate-100/50 text-[10px] text-slate-400">
                                <span className="font-medium text-slate-600 flex items-center gap-1.5">By {d.author.name} <RoleBadge role={d.author.role} name={d.author.name} /></span>
                                <div className="flex items-center gap-2">
                                  {d.images && d.images.length > 0 && (
                                    <span>{d.images.length} image{d.images.length === 1 ? "" : "s"}</span>
                                  )}
                                  <span>{count} repl{count === 1 ? "y" : "ies"}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Right Column: Selected doubt details and comments tree */}
                  {selectedDoubtId && (
                    <div className="lg:col-span-7 bg-white rounded-2xl border border-[#dce5d4] p-5 md:p-6 shadow-sm space-y-6">
                      {(() => {
                        const doubt = doubts.find((d) => d.id === selectedDoubtId);
                        if (!doubt) return <p className="text-sm text-slate-400 py-6 text-center">Select a doubt to view details.</p>;
                        return (
                          <>
                            {/* Detail header */}
                            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100 flex-wrap">
                              <div className="flex items-center gap-3">
                                <span className="grid place-items-center w-8 h-8 rounded-lg bg-[#7d9b76]/10 text-[#7d9b76] text-xs font-bold shrink-0">
                                  {doubt.author.initials}
                                </span>
                                <div>
                                  <h3 className="text-sm font-bold text-slate-800 leading-tight">
                                    {doubt.author.name}
                                  </h3>
                                  <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1 flex-wrap">
                                    <RoleBadge role={doubt.author.role} name={doubt.author.name} />
                                    <span>· {doubt.createdAt.toLocaleString()}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                {profile.role !== "admin" && (
                                  <button
                                    onClick={() => {
                                      if (doubt.reported) {
                                        toast.info("This doubt has already been reported.");
                                        return;
                                      }
                                      setIsDoubtReportOpen(true);
                                    }}
                                    disabled={doubt.reported}
                                    className={cn(
                                      "flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-bold transition cursor-pointer",
                                      doubt.reported
                                        ? "border-slate-200 text-slate-400 bg-slate-50 cursor-not-allowed"
                                        : "border-rose-200 text-rose-600 bg-rose-50/50 hover:bg-rose-50"
                                    )}
                                    title={doubt.reported ? "Already reported" : "Report doubt thread"}
                                  >
                                    <Flag className="w-3.5 h-3.5" />
                                    {doubt.reported ? "Reported" : "Report"}
                                  </button>
                                )}
                                <button
                                  onClick={() => setSelectedDoubtId(null)}
                                  className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {/* Details Content */}
                            <div>
                              <h2 className="font-display text-xl font-bold text-slate-800 leading-snug">
                                {doubt.question}
                              </h2>
                              <p className="text-sm text-slate-600 mt-3 whitespace-pre-wrap leading-relaxed">
                                {doubt.description}
                              </p>

                              {/* Attached images grid */}
                              {doubt.images && doubt.images.length > 0 && (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4">
                                  {doubt.images.map((img, i) => (
                                    <div
                                      key={i}
                                      onClick={() => {
                                        const w = window.open();
                                        w?.document.write(`<img src="${img}" style="max-width:100%; max-height:100vh; display:block; margin:auto;" />`);
                                      }}
                                      className="aspect-video rounded-xl border border-slate-100 overflow-hidden cursor-pointer bg-slate-50 aspect-video group"
                                    >
                                      <img src={img} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" alt="Attachment" />
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Q&A Comments Thread */}
                            <div className="pt-6 border-t border-slate-100">
                              <CommentThread postId={doubt.id} />
                            </div>

                            <ReportModal
                              isOpen={isDoubtReportOpen}
                              onClose={() => setIsDoubtReportOpen(false)}
                              onSubmit={(reason, details) => {
                                doubt.reported = true;
                                doubt.reportReason = reason;
                                doubt.reportDetails = details;
                                saveDoubtsToStorage();
                                toast.success("Doubt reported. It has been sent to moderation.");
                                setForceUpdate(f => f + 1);
                              }}
                              itemType="doubt"
                            />
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* 3. CHAT ROOM TAB */}
              <TabsContent value="chat" className="mt-0 focus-visible:outline-none">
                <div className="rounded-[1.5rem] border border-[#dce5d4] bg-white shadow-sm flex flex-col h-[600px] overflow-hidden">
                  
                  {/* Chat Info Header */}
                  <header className="p-4 border-b border-slate-100 bg-[#faf8f3] flex items-center justify-between shrink-0">
                    <div>
                      <h3 className="font-display text-sm font-bold text-slate-800">Section {offering.section} Group Chat</h3>
                      <p className="text-[10px] text-slate-500 mt-0.5">Faculty, CR, and all students can chat here.</p>
                    </div>
                    <span className="text-[9px] uppercase tracking-widest font-black text-[#7d9b76]">Online</span>
                  </header>

                  {/* Message Logs */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#faf8f3]/25 scrollbar-thin">
                    {chatMessages.length === 0 ? (
                      <p className="text-slate-400 text-xs py-10 text-center">No messages yet. Send a hello!</p>
                    ) : (
                      chatMessages.map((msg) => {
                        const isSelf = msg.author.name === activeUser.name;
                        const isFaculty = msg.author.role === "faculty";
                        return (
                          <div
                            key={msg.id}
                            className={cn(
                              "flex flex-col max-w-[75%] rounded-2xl p-3 shadow-sm",
                              isSelf
                                ? "ml-auto bg-[#7d9b76] text-white rounded-br-none"
                                : isFaculty
                                  ? "bg-amber-50 border border-amber-200 text-slate-800 rounded-bl-none"
                                  : "bg-white border border-[#dce5d4] text-slate-800 rounded-bl-none"
                            )}
                          >
                            <div className="flex items-center gap-1.5 text-[9px] font-bold mb-1 opacity-90 flex-wrap">
                              <span className={isSelf ? "text-white/90" : "text-slate-600"}>
                                {msg.author.name}
                              </span>
                              <RoleBadge role={msg.author.role} name={msg.author.name} />
                            </div>
                            <p className="text-xs leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                            <span className={cn(
                              "text-[8px] mt-1.5 self-end opacity-70",
                              isSelf ? "text-white/80" : "text-slate-400"
                            )}>
                              {msg.createdAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                        );
                      })
                    )}
                    <div ref={chatBottomRef} />
                  </div>

                  {/* Input Form */}
                  <form onSubmit={handleChatSend} className="p-3 border-t border-slate-100 bg-white flex gap-2 items-center shrink-0">
                    <input
                      type="text"
                      required
                      placeholder="Send a chat message to your section..."
                      value={chatInputText}
                      onChange={(e) => setChatInputText(e.target.value)}
                      className="flex-1 h-10 px-4 rounded-full border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-[#faf8f3]"
                    />
                    <button
                      type="submit"
                      className="grid place-items-center w-10 h-10 rounded-full bg-[#7d9b76] text-white hover:bg-[#6b8865] shrink-0 transition shadow-sm cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </TabsContent>

              {/* 4. TASKS & SCHEDULE TAB */}
              <TabsContent value="schedule" className="mt-0 focus-visible:outline-none animate-in fade-in duration-200">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Class Timings */}
                  <div className="md:col-span-2 bg-white border border-[#dce5d4] rounded-2xl p-6 shadow-sm space-y-6">
                    <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
                      <Calendar className="w-5 h-5 text-[#7d9b76]" />
                      <h3 className="font-display text-lg font-bold text-slate-800">Class Section Schedule</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {offering.days.map((day, i) => (
                        <div key={i} className="flex flex-col gap-2 p-4 bg-[#faf8f3] rounded-xl border border-[#dce5d4]/40 hover:border-[#7d9b76]/30 transition">
                          <span className="inline-block self-start px-2 py-0.5 rounded bg-[#7d9b76] text-white text-[10px] font-black uppercase tracking-wider">
                            {day}
                          </span>
                          <span className="text-sm font-bold text-slate-800">{offering.times[i]}</span>
                          <span className="text-xs text-slate-500 font-medium">Room {offering.rooms[i] || offering.rooms[0]}</span>
                        </div>
                      ))}
                    </div>

                    <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl space-y-2">
                      <h4 className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        Trimester Course Info
                      </h4>
                      <div className="grid grid-cols-2 gap-y-2 text-[11px] text-slate-600 font-semibold">
                        <div>Course Code: <span className="font-bold text-slate-800">{offering.course_code}</span></div>
                        <div>Total Credits: <span className="font-bold text-slate-800">{offering.credit} credits</span></div>
                        <div>Initial: <span className="font-bold text-slate-800">{offering.faculty_initial}</span></div>
                        <div>Trimester: <span className="font-bold text-slate-800">Spring 2026</span></div>
                      </div>
                    </div>
                  </div>

                  {/* Grading Milestones & Deadlines */}
                  <div className="bg-white border border-[#dce5d4] rounded-2xl p-6 shadow-sm space-y-4">
                    <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                      <ClipboardList className="w-4 h-4 text-[#7d9b76]" />
                      <h3 className="font-display text-sm font-bold text-slate-800">Grading Deadlines</h3>
                    </div>

                    <div className="space-y-4 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[1px] before:bg-slate-100">
                      <div className="relative pl-7 space-y-0.5">
                        <span className="absolute left-1.5 top-1 w-3.5 h-3.5 rounded-full bg-slate-200 border border-white" />
                        <h4 className="text-xs font-bold text-slate-400 line-through">Class Test 1</h4>
                        <p className="text-[10px] text-slate-400">Completed (10 Marks)</p>
                      </div>
                      <div className="relative pl-7 space-y-0.5">
                        <span className="absolute left-1.5 top-1 w-3.5 h-3.5 rounded-full bg-slate-200 border border-white" />
                        <h4 className="text-xs font-bold text-slate-400 line-through">Class Test 2</h4>
                        <p className="text-[10px] text-slate-400">Completed (10 Marks)</p>
                      </div>
                      <div className="relative pl-7 space-y-0.5">
                        <span className="absolute left-1.5 top-1 w-3.5 h-3.5 rounded-full bg-amber-500 ring-2 ring-amber-100" />
                        <h4 className="text-xs font-bold text-slate-800">Midterm Exam Evaluation</h4>
                        <p className="text-[10px] text-amber-600 font-bold">June 20, 2026 (30 Marks)</p>
                      </div>
                      {hasProject(code) && (
                        <>
                          <div className="relative pl-7 space-y-0.5">
                            <span className="absolute left-1.5 top-1 w-3.5 h-3.5 rounded-full bg-slate-300 border border-white" />
                            <h4 className="text-xs font-bold text-slate-700">Project Update 1</h4>
                            <p className="text-[10px] text-slate-500">July 5, 2026 (20 Marks)</p>
                          </div>
                          <div className="relative pl-7 space-y-0.5">
                            <span className="absolute left-1.5 top-1 w-3.5 h-3.5 rounded-full bg-slate-300 border border-white" />
                            <h4 className="text-xs font-bold text-slate-700">Project Final Viva</h4>
                            <p className="text-[10px] text-slate-500">August 10, 2026 (30 Marks)</p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                </div>
              </TabsContent>

              {/* 5. STUDENTS & GRADES TAB */}
              <TabsContent value="students" className="mt-0 focus-visible:outline-none animate-in fade-in duration-200">
                <div className="space-y-6">
                  
                  {/* Summary Bar */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white border border-[#dce5d4] p-4 rounded-2xl shadow-sm text-center">
                      <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Class Size</p>
                      <p className="text-2xl font-black text-[#7d9b76] mt-1">{students.length}</p>
                    </div>
                    <div className="bg-white border border-[#dce5d4] p-4 rounded-2xl shadow-sm text-center">
                      <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Avg. Attendance</p>
                      <p className="text-2xl font-black text-[#7d9b76] mt-1">
                        {Math.round(students.reduce((acc, s) => acc + s.attendance, 0) / (students.length || 1))}%
                      </p>
                    </div>
                    <div className="bg-white border border-[#dce5d4] p-4 rounded-2xl shadow-sm text-center">
                      <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Midterm Avg.</p>
                      <p className="text-2xl font-black text-[#7d9b76] mt-1">
                        {parseFloat((students.reduce((acc, s) => acc + s.midMarks, 0) / (students.length || 1)).toFixed(1))}/30
                      </p>
                    </div>
                    <div className="bg-white border border-[#dce5d4] p-4 rounded-2xl shadow-sm text-center">
                      <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Risk Status</p>
                      <p className="text-sm font-bold text-rose-500 mt-2">
                        {students.filter(s => s.overallStatus === "Critical Risk").length} Critical Risks
                      </p>
                    </div>
                  </div>

                  {/* Table Control */}
                  <div className="flex items-center gap-4 bg-[#faf8f3] border border-[#dce5d4] p-3.5 rounded-2xl">
                    <div className="relative max-w-xs w-full">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search student name, ID..."
                        value={studentSearchQuery}
                        onChange={(e) => setStudentSearchQuery(e.target.value)}
                        className="w-full h-8 pl-9 pr-7 rounded-full border border-[#dce5d4] bg-white text-xs font-semibold focus:outline-none focus:border-[#7d9b76] transition"
                      />
                      {studentSearchQuery && (
                        <button onClick={() => setStudentSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Students Table */}
                  <div className="bg-white border border-[#dce5d4] rounded-2xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-100 bg-[#faf8f3]/50 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            <th className="py-3.5 px-6">Student</th>
                            <th className="py-3.5 px-4">Student ID</th>
                            <th className="py-3.5 px-4">CT Marks (1, 2, 3)</th>
                            <th className="py-3.5 px-4">Midterm (30)</th>
                            <th className="py-3.5 px-4">Attendance</th>
                            <th className="py-3.5 px-4">Status</th>
                            {hasProject(code) && <th className="py-3.5 px-4">Project Grades</th>}
                            <th className="py-3.5 px-6 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                          {filteredStudents.length === 0 ? (
                            <tr>
                              <td colSpan={hasProject(code) ? 8 : 7} className="py-10 text-center text-slate-400 font-medium">
                                No students match your search filter.
                              </td>
                            </tr>
                          ) : (
                            filteredStudents.map((s) => {
                              const overallAttColor = s.attendance >= 85 
                                ? "text-emerald-600 bg-emerald-50 border-emerald-100" 
                                : s.attendance >= 75 
                                  ? "text-amber-600 bg-amber-50 border-amber-100" 
                                  : "text-rose-600 bg-rose-50 border-rose-100";

                              const statusColor = s.overallStatus === "Excellent"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : s.overallStatus === "Steady"
                                  ? "bg-slate-50 text-slate-700 border-slate-200"
                                  : s.overallStatus === "Needs Attention"
                                    ? "bg-amber-50 text-amber-700 border-amber-200"
                                    : "bg-rose-50 text-rose-700 border-rose-200";

                              return (
                                <tr key={s.id} className="hover:bg-slate-50/50 transition">
                                  <td className="py-3.5 px-6 font-semibold flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#7d9b76] to-[#a8c0a0] flex items-center justify-center text-white font-bold text-xs uppercase shadow-sm">
                                      {s.name.split(" ").map(x => x[0]).join("").slice(0, 2)}
                                    </div>
                                    <div>
                                      <p className="text-slate-800 font-bold text-xs leading-none">{s.name}</p>
                                      <p className="text-[10px] text-slate-400 mt-1 font-semibold leading-none">{s.email}</p>
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-4 font-mono font-bold text-slate-600">{s.id}</td>
                                  <td className="py-3.5 px-4">
                                    <div className="flex items-center gap-1">
                                      {s.ctMarks.map((m, idx) => (
                                        <span key={idx} className="inline-block px-1.5 py-0.5 rounded bg-slate-100 font-mono font-bold text-slate-700">
                                          {m}
                                        </span>
                                      ))}
                                      <span className="text-[10px] text-slate-400 font-semibold ml-1.5">
                                        (Avg: {parseFloat((s.ctMarks.reduce((a, b) => a + b, 0) / (s.ctMarks.length || 1)).toFixed(1))})
                                      </span>
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-4 font-mono font-bold text-slate-700">{s.midMarks}</td>
                                  <td className="py-3.5 px-4">
                                    <div className="flex items-center gap-2">
                                      <div className="w-16 h-1.5 rounded-full bg-slate-100 overflow-hidden hidden sm:block shrink-0">
                                        <div 
                                          className={cn(
                                            "h-full rounded-full transition-all duration-300",
                                            s.attendance >= 85 ? "bg-emerald-500" : s.attendance >= 75 ? "bg-amber-500" : "bg-rose-500"
                                          )} 
                                          style={{ width: `${s.attendance}%` }} 
                                        />
                                      </div>
                                      <span className={cn("inline-flex items-center px-2 py-0.5 rounded border text-[10px] font-bold", overallAttColor)}>
                                        {s.attendance}%
                                      </span>
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-4">
                                    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-wider", statusColor)}>
                                      {s.overallStatus}
                                    </span>
                                  </td>
                                  {hasProject(code) && (
                                    <td className="py-3.5 px-4">
                                      <div className="flex flex-wrap gap-1 max-w-[180px]">
                                        {(s.projectGrades || []).length === 0 ? (
                                          <span className="text-[10px] text-slate-400 italic">No grades</span>
                                        ) : (
                                          (s.projectGrades || []).map((g, gi) => (
                                            <span 
                                              key={gi} 
                                              className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#faf8f3] border border-[#dce5d4]/60 text-[9px] font-bold text-slate-600"
                                              title={g.feedback ? `Feedback: ${g.feedback}` : undefined}
                                            >
                                              {g.componentName}: {g.marksObtained}/{g.maxMarks}
                                            </span>
                                          ))
                                        )}
                                      </div>
                                    </td>
                                  )}
                                  <td className="py-3.5 px-6 text-right">
                                    <button
                                      onClick={() => handleOpenStudentEditor(s)}
                                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-[#7d9b76] hover:text-white border border-[#7d9b76]/20 hover:bg-[#7d9b76] bg-white rounded-xl transition duration-200 cursor-pointer shadow-sm active:scale-95 shrink-0"
                                    >
                                      <Edit className="w-3.5 h-3.5" />
                                      Grade
                                    </button>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* 6. PROJECT TEAMS TAB */}
              {hasProject(code) && (
                <TabsContent value="project-teams" className="mt-0 focus-visible:outline-none animate-in fade-in duration-200">
                  <div className="space-y-6">
                    
                    {/* Header Controls */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-4 border-y border-[#dce5d4]/40 bg-[#faf8f3]/25 px-4 rounded-2xl">
                      <div>
                        <h4 className="text-xs text-slate-500 font-bold">
                          Total Active Course Teams: <span className="text-slate-800 font-bold">{sectionTeams.length}</span>
                        </h4>
                        <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                          {unassignedStudents.length} students remain unassigned to any team.
                        </p>
                      </div>

                      <button
                        onClick={() => setIsCreateTeamOpen(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#7d9b76] hover:bg-[#6b8865] text-white text-xs font-bold transition shadow-sm cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Create Team Manually
                      </button>
                    </div>

                    {/* Teams Grid */}
                    {sectionTeams.length === 0 ? (
                      <div className="text-center py-16 bg-white border border-[#dce5d4] rounded-2xl shadow-sm">
                        <Users className="w-8 h-8 mx-auto text-slate-300 mb-3" />
                        <p className="text-sm text-slate-500 font-medium">No project teams created for this section yet.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {sectionTeams.map((team) => {
                          const acceptedMembers = team.members.filter(m => m.status === "accepted");
                          
                          return (
                            <div 
                              key={team.id}
                              className="bg-white border border-[#dce5d4] rounded-2xl shadow-sm flex flex-col justify-between overflow-hidden hover:border-[#7d9b76]/60 transition duration-300 group"
                            >
                              {/* Header */}
                              <div className="p-5 border-b border-slate-100 flex justify-between items-start gap-4">
                                <div>
                                  <span className="inline-flex items-center px-2 py-0.5 rounded bg-emerald-50 border border-emerald-100 text-[9px] font-black text-emerald-700 font-mono tracking-wider">
                                    {team.courseCode} Sec {offering.section}
                                  </span>
                                  <h3 className="font-display text-lg font-black text-slate-800 tracking-tight mt-1">
                                    Team {team.teamName}
                                  </h3>
                                </div>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <button
                                      className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition shrink-0 cursor-pointer"
                                      title="Team Actions"
                                    >
                                      <MoreHorizontal className="w-4 h-4" />
                                    </button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end" className="w-36 bg-white border border-[#dce5d4] rounded-xl shadow-lg p-1">
                                    <DropdownMenuItem
                                      onClick={() => handleOpenEditTeamModal(team)}
                                      className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-lg cursor-pointer transition"
                                    >
                                      <Edit className="w-3.5 h-3.5 text-[#7d9b76]" />
                                      Edit Team
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => handleDeleteTeamClick(team.id, team.teamName)}
                                      className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700 rounded-lg cursor-pointer transition"
                                    >
                                      <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                                      Delete Team
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>

                              {/* Members & Grades */}
                              <div className="p-5 space-y-4 flex-1">
                                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                  Roster & Project Grades
                                </h4>

                                <div className="space-y-3.5">
                                  {team.members.map((member) => {
                                    const isLeader = member.email.trim().toLowerCase() === team.leaderEmail.trim().toLowerCase();
                                    const isPending = member.status === "pending";
                                    
                                    // Lookup grades for student
                                    const student = students.find(s => s.email.trim().toLowerCase() === member.email.trim().toLowerCase());
                                    const prGrades = student ? student.projectGrades || [] : [];

                                    return (
                                      <div key={member.email} className="space-y-1.5 pl-1.5 border-l-2 border-slate-100 hover:border-[#7d9b76]/40 transition pl-3">
                                        <div className="flex items-center justify-between gap-4 flex-wrap">
                                          <div className="flex items-center gap-1.5 min-w-0">
                                            {isLeader ? (
                                              <>
                                                <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
                                                <span className="text-xs font-bold text-slate-800 truncate">
                                                  {member.name || student?.name || member.email}
                                                </span>
                                                <span className="text-[8px] bg-amber-50 border border-amber-200 text-amber-600 px-1 py-0.25 rounded font-black uppercase tracking-wider shrink-0">
                                                  Leader
                                                </span>
                                              </>
                                            ) : (
                                              <>
                                                <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", isPending ? "bg-amber-400" : "bg-slate-300")} />
                                                <span className={cn("text-xs font-semibold truncate", isPending ? "text-slate-400 italic" : "text-slate-700")}>
                                                  {member.name || student?.name || member.email}
                                                </span>
                                              </>
                                            )}
                                          </div>

                                          {/* Actions: Grade */}
                                          <div className="flex items-center gap-1.5 shrink-0">
                                            {/* Individual Grading button */}
                                            {!isPending && (
                                              <button
                                                onClick={() => {
                                                  setGradeComponentName("");
                                                  setGradeObtained("");
                                                  setGradeMax("10");
                                                  setGradeFeedback("");
                                                  setGradingTarget({
                                                    type: "member",
                                                    targetId: student?.id || "",
                                                    name: student?.name || member.email,
                                                    email: member.email
                                                  });
                                                }}
                                                className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold text-[#7d9b76] hover:text-white border border-[#dce5d4] hover:bg-[#7d9b76] bg-white rounded-xl transition duration-200 cursor-pointer shadow-sm active:scale-95 shrink-0"
                                              >
                                                <Award className="w-3.5 h-3.5" />
                                                Grade
                                              </button>
                                            )}
                                          </div>
                                        </div>

                                        {/* Project Grades list */}
                                        {!isPending && (
                                          <div className="flex gap-1.5 flex-wrap pl-3">
                                            {prGrades.length === 0 ? (
                                              <span className="text-[10px] text-slate-400 italic font-medium">No project grades yet</span>
                                            ) : (
                                              prGrades.map((g, gi) => (
                                                <span 
                                                  key={gi} 
                                                  className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#faf8f3] border border-[#dce5d4]/60 text-[9px] font-bold text-slate-600"
                                                  title={g.feedback ? `Feedback: ${g.feedback}` : undefined}
                                                >
                                                  {g.componentName}: {g.marksObtained}/{g.maxMarks}
                                                </span>
                                              ))
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Footer Operations */}
                              <div className="px-5 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-end text-xs gap-3 shrink-0 flex-wrap">
                                
                                {/* Grade Team Button */}
                                {acceptedMembers.length > 0 && (
                                  <button
                                    onClick={() => {
                                      setGradeComponentName("");
                                      setGradeObtained("");
                                      setGradeMax("10");
                                      setGradeFeedback("");
                                      setGradingTarget({
                                        type: "team",
                                        targetId: team.id,
                                        name: team.teamName
                                      });
                                    }}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition duration-200 cursor-pointer shadow-sm shadow-amber-500/10 active:scale-95 shrink-0"
                                  >
                                    <Award className="w-3.5 h-3.5" />
                                    Grade Whole Team
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </TabsContent>
              )}

              {/* 6. EXAMS & ASSIGNMENTS TAB */}
              <TabsContent value="exams" className="mt-0 focus-visible:outline-none">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Faculty View */}
                  {currentUserRole === "faculty" && (
                    <div className="lg:col-span-12 space-y-4">
                      {/* Exam Creator Form */}
                      <div className="rounded-2xl border border-[#dce5d4] bg-[#faf8f3] p-4 shadow-sm">
                        <button
                          onClick={() => setIsCreateExamOpen((prev) => !prev)}
                          className="flex items-center justify-between w-full font-display text-sm font-semibold text-slate-800 cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Plus className="w-4 h-4 text-[#7d9b76]" />
                            Create New Exam/Assignment
                          </span>
                          <span className="text-xs text-[#7d9b76] hover:underline">
                            {isCreateExamOpen ? "Close Form" : "Open Form"}
                          </span>
                        </button>

                        <AnimatePresence>
                          {isCreateExamOpen && (
                            <motion.form
                              onSubmit={handleCreateExamSubmit}
                              initial={{ opacity: 0, height: 0, marginTop: 0 }}
                              animate={{ opacity: 1, height: "auto", marginTop: 12 }}
                              exit={{ opacity: 0, height: 0, marginTop: 0 }}
                              className="space-y-3 overflow-hidden pt-3 border-t border-slate-200/50"
                            >
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Title</label>
                                  <input
                                    type="text"
                                    required
                                    placeholder="e.g. Midterm Programming Assignment"
                                    value={newExamTitle}
                                    onChange={(e) => setNewExamTitle(e.target.value)}
                                    className="w-full h-9 px-3 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Max Marks</label>
                                  <input
                                    type="number"
                                    required
                                    min="1"
                                    placeholder="e.g. 20"
                                    value={newExamMaxMarks}
                                    onChange={(e) => setNewExamMaxMarks(e.target.value)}
                                    className="w-full h-9 px-3 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white"
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Deadline</label>
                                  <input
                                    type="datetime-local"
                                    value={newExamDeadline}
                                    onChange={(e) => setNewExamDeadline(e.target.value)}
                                    className="w-full h-9 px-3 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Attachment Document (Optional)</label>
                                  <input
                                    key={fileInputKey}
                                    type="file"
                                    onChange={(e) => {
                                      if (e.target.files && e.target.files[0]) {
                                        setNewExamAttachmentName(e.target.files[0].name);
                                      }
                                    }}
                                    className="w-full h-9 px-3 py-1.5 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white file:mr-2 file:py-0.5 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-[#7d9b76] file:text-white file:cursor-pointer"
                                  />
                                </div>
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Instructions / Questions</label>
                                <textarea
                                  rows={4}
                                  placeholder="Write instructions, question links, or assignment specifications here..."
                                  value={newExamQuestions}
                                  onChange={(e) => setNewExamQuestions(e.target.value)}
                                  className="w-full p-3 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white resize-none"
                                />
                              </div>

                              <button
                                type="submit"
                                className="w-full h-9 bg-[#7d9b76] hover:bg-[#6c8766] text-white text-xs font-bold rounded-xl transition duration-200 cursor-pointer shadow-sm shadow-[#7d9b76]/10"
                              >
                                Create Portal Event
                              </button>
                            </motion.form>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* List of Exams */}
                      <div className="space-y-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Active Portals</h3>
                        {exams.length === 0 ? (
                          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-xs text-slate-400">
                            No exam or assignment portals created yet.
                          </div>
                        ) : (
                          exams.map((exam) => {
                            const submissionsCount = exam.submissions?.length || 0;
                            const gradedCount = exam.submissions?.filter((s) => s.marksObtained !== undefined).length || 0;

                            return (
                              <div
                                key={exam.id}
                                onClick={() =>
                                  navigate({
                                    to: "/courses/$courseCode/submissions",
                                    params: { courseCode: encodeCourseCode(code) },
                                    search: { examId: exam.id, section: offering.section },
                                  })
                                }
                                className="p-4 rounded-xl border bg-white shadow-sm hover:shadow-md cursor-pointer transition relative border-slate-200 hover:border-[#7d9b76] transition-colors group"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-bold text-[#7d9b76] uppercase tracking-wider bg-[#7d9b76]/10 px-2 py-0.5 rounded">
                                    Max Marks: {exam.maxMarks}
                                  </span>
                                  <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                    <span className="text-[10px] text-slate-400 flex items-center gap-1 font-medium">
                                      <Clock className="w-3 h-3" />
                                      Due: {exam.deadline?.replace("T", " ")}
                                    </span>
                                    
                                    <DropdownMenu>
                                      <DropdownMenuTrigger asChild>
                                        <button className="p-1 rounded-full hover:bg-slate-105 text-slate-400 hover:text-slate-600 transition duration-150 cursor-pointer shrink-0">
                                          <MoreHorizontal className="w-3.5 h-3.5" />
                                        </button>
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent align="end" className="bg-white border border-slate-150 shadow-lg rounded-xl p-1 min-w-[120px]">
                                        <DropdownMenuItem
                                          onClick={() => handleOpenEditExamModal(exam)}
                                          className="flex items-center gap-2 px-2.5 py-1.8 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer transition"
                                        >
                                          <Edit className="w-3.5 h-3.5" />
                                          Edit Portal
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() => handleDeleteExamClick(exam.id, exam.title)}
                                          className="flex items-center gap-2 px-2.5 py-1.8 text-xs font-semibold text-rose hover:bg-rose/5 rounded-lg cursor-pointer transition"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                          Delete Portal
                                        </DropdownMenuItem>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  </div>
                                </div>

                                <h4 className="font-display text-sm font-bold text-slate-800 mt-2">
                                  {exam.title}
                                </h4>

                                <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100 text-[10px] text-slate-400 font-semibold">
                                  <span>Created: {new Date(exam.createdAt).toLocaleDateString()}</span>
                                  <span>
                                    {submissionsCount} Submission{submissionsCount !== 1 && "s"} ({gradedCount} Graded)
                                  </span>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}

                  {/* Student View */}
                  {currentUserRole === "student" && (
                    <div className="lg:col-span-12 space-y-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="font-display text-xl font-bold tracking-tight text-slate-800">
                            Available Exams & Assignments
                          </h2>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Submit your solutions or download instructions files and check marks.
                          </p>
                        </div>
                      </div>

                      {exams.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-400">
                          No active exams or assignments posted for your section yet.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          {exams.map((exam) => {
                            const emailToUse = profile.email || "arif.khan@example.com";
                            const submission = exam.submissions?.find(
                              (s) => s.studentEmail.toLowerCase().trim() === emailToUse.toLowerCase().trim()
                            );
                            const isGraded = submission?.marksObtained !== undefined;

                            return (
                              <div
                                key={exam.id}
                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 hover:shadow-md transition"
                              >
                                <div className="flex items-center justify-between flex-wrap gap-2">
                                  <span className="text-[10px] font-bold text-[#7d9b76] uppercase tracking-wider bg-[#7d9b76]/10 px-2 py-0.5 rounded">
                                    Marks: {exam.maxMarks}
                                  </span>
                                  <span className="text-[10px] text-slate-400 flex items-center gap-1 font-semibold">
                                    <Clock className="w-3 h-3" />
                                    Deadline: {exam.deadline?.replace("T", " ")}
                                  </span>
                                </div>

                                <div>
                                  <h3 className="font-display text-base font-bold text-slate-850">
                                    {exam.title}
                                  </h3>
                                  <div className="mt-2 text-xs text-slate-600 bg-slate-50 border border-slate-100 p-3 rounded-xl whitespace-pre-wrap">
                                    {exam.questions}
                                  </div>
                                </div>

                                {exam.attachmentName && (
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-bold text-slate-400">Attachment:</span>
                                    <button
                                      onClick={() => toast.success(`Downloaded mock file: ${exam.attachmentName}`)}
                                      className="text-xs text-[#7d9b76] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                                    >
                                      <FileText className="w-3.5 h-3.5" />
                                      {exam.attachmentName}
                                    </button>
                                  </div>
                                )}

                                {/* Submission Status Panel */}
                                <div className="pt-3 border-t border-slate-100 space-y-3">
                                  {submission ? (
                                    <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 space-y-2">
                                      <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
                                        <div className="flex items-center gap-1.5 text-emerald-600 font-bold">
                                          <CheckCircle2 className="w-4 h-4" />
                                          Submitted
                                          {(() => {
                                            const timing = getSubmissionTimingStatus(submission.submittedAt, exam.deadline);
                                            return (
                                              <span className={cn(
                                                "px-1.5 py-0.5 rounded text-[8px] font-bold border uppercase tracking-wider",
                                                timing.status === "early"
                                                  ? "bg-emerald-50 text-emerald-600 border-emerald-200/30"
                                                  : "bg-rose-50 text-rose-600 border-rose-200/30"
                                              )}>
                                                {timing.text}
                                              </span>
                                            );
                                          })()}
                                        </div>
                                        <span className="text-[10px] text-slate-400 font-medium">
                                          {new Date(submission.submittedAt).toLocaleString()}
                                        </span>
                                      </div>
                                      <div className="text-xs text-slate-600">
                                        File Name: <span className="font-mono font-bold text-slate-705">{submission.submittedFile}</span>
                                      </div>

                                      {isGraded ? (
                                        <div className="mt-2.5 pt-2.5 border-t border-slate-200/50 space-y-1">
                                          <div className="flex items-center justify-between text-xs font-bold text-[#7d9b76]">
                                            <span className="flex items-center gap-1">
                                              <Award className="w-4 h-4" />
                                              Graded Score:
                                            </span>
                                            <span className="text-sm font-display">{submission.marksObtained} / {exam.maxMarks}</span>
                                          </div>
                                          {submission.feedback && (
                                            <div className="text-[11px] text-slate-550 bg-white p-2 rounded border border-slate-100 mt-1 italic">
                                              <span className="font-bold text-slate-600 font-sans not-italic">Feedback: </span>
                                              "{submission.feedback}"
                                            </div>
                                          )}
                                        </div>
                                      ) : (
                                        <div className="text-[10px] text-amber-605 font-bold bg-amber-50 px-2 py-1 rounded border border-amber-100 mt-2 text-center uppercase tracking-wider">
                                          Awaiting Grading
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-1.5 text-amber-605 text-xs font-bold">
                                      <AlertTriangle className="w-4 h-4" />
                                      Not Submitted Yet
                                    </div>
                                  )}

                                  {/* Student Upload Form */}
                                  <form
                                    onSubmit={(e) => handleStudentSubmitAssignment(e, exam.id)}
                                    className="flex items-center gap-2 mt-2"
                                  >
                                    <input
                                      key={studentSubInputKey}
                                      type="file"
                                      required
                                      onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                          setStudentSubmissionFile(e.target.files[0].name);
                                        }
                                      }}
                                      className="flex-1 h-9 px-3 py-1.5 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white file:mr-2 file:py-0.5 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-[#7d9b76] file:text-white file:cursor-pointer"
                                    />
                                    <button
                                      type="submit"
                                      className="h-9 px-4 bg-[#7d9b76] hover:bg-[#6c8766] text-white text-xs font-bold rounded-xl transition duration-200 cursor-pointer shrink-0 shadow-sm"
                                    >
                                      {submission ? "Resubmit" : "Submit File"}
                                    </button>
                                  </form>
                                  {submission && (
                                    <p className="text-[10px] text-slate-400 text-center font-medium mt-1">
                                      You can upload a new file above to overwrite your previous submission.
                                    </p>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* EDIT STUDENT GRADES MODAL */}
          <AnimatePresence>
            {editingStudent && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white rounded-2xl border border-[#dce5d4] p-6 shadow-2xl w-full max-w-sm max-h-[90vh] overflow-y-auto"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="font-display text-base font-bold text-slate-800">
                      Grade Student Details
                    </h3>
                    <button
                      onClick={() => setEditingStudent(null)}
                      className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleStudentGradesSubmit} className="py-4 space-y-4">
                    <div className="p-3 bg-[#faf8f3] rounded-xl border border-[#dce5d4]/40">
                      <p className="text-xs font-bold text-slate-800 leading-none">{editingStudent.name}</p>
                      <p className="text-[10px] text-slate-400 mt-1 font-semibold leading-none">{editingStudent.id}</p>
                    </div>

                    {/* CT Marks */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Class Tests Marks (Out of 20)
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {editCtMarks.map((m, idx) => (
                          <div key={idx} className="space-y-1">
                            <span className="text-[9px] font-bold text-slate-400 font-mono">CT {idx + 1}</span>
                            <input
                              type="number"
                              step="0.5"
                              min="0"
                              max="20"
                              required
                              value={m}
                              onChange={(e) => {
                                const copy = [...editCtMarks];
                                copy[idx] = e.target.value;
                                setEditCtMarks(copy);
                              }}
                              className="w-full h-8 px-2 border border-[#dce5d4] rounded-lg text-xs font-mono font-bold text-center bg-[#faf8f3] focus:outline-none focus:ring-1 focus:ring-[#7d9b76]"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Midterm Marks */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Midterm Examination (Out of 30)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="30"
                        required
                        value={editMidMarks}
                        onChange={(e) => setEditMidMarks(e.target.value)}
                        className="w-full h-9 px-3 border border-[#dce5d4] rounded-xl text-xs font-mono font-bold bg-[#faf8f3] focus:outline-none focus:ring-1 focus:ring-[#7d9b76]"
                      />
                    </div>

                    {/* Attendance */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Attendance Percentage (0-100)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        required
                        value={editAttendance}
                        onChange={(e) => setEditAttendance(e.target.value)}
                        className="w-full h-9 px-3 border border-[#dce5d4] rounded-xl text-xs font-mono font-bold bg-[#faf8f3] focus:outline-none focus:ring-1 focus:ring-[#7d9b76]"
                      />
                    </div>

                    {/* Overall Status */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Overall Performance Status
                      </label>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as StudentGrades["overallStatus"])}
                        className="w-full h-9 px-3 border border-[#dce5d4] rounded-xl text-xs bg-[#faf8f3] focus:outline-none focus:ring-1 focus:ring-[#7d9b76]"
                      >
                        <option value="Excellent">Excellent</option>
                        <option value="Steady">Steady</option>
                        <option value="Needs Attention">Needs Attention</option>
                        <option value="Critical Risk">Critical Risk</option>
                      </select>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setEditingStudent(null)}
                        className="px-4 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-full bg-[#7d9b76] text-white text-xs font-semibold hover:bg-[#6b8865] transition cursor-pointer"
                      >
                        Save Grades
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* EDIT EXAM MODAL */}
          <AnimatePresence>
            {editingExamTarget && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white rounded-2xl border border-[#dce5d4] p-6 shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="font-display text-base font-bold text-slate-800 flex items-center gap-1.5">
                      <Edit className="w-4 h-4 text-[#7d9b76]" />
                      Edit Exam/Assignment Portal
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingExamTarget(null)}
                      className="p-1 rounded-full hover:bg-slate-105 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form onSubmit={handleEditExamSubmit} className="space-y-4 pt-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Title</label>
                        <input
                          type="text"
                          required
                          value={editExamTitle}
                          onChange={(e) => setEditExamTitle(e.target.value)}
                          className="w-full h-9 px-3 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Max Marks</label>
                        <input
                          type="number"
                          required
                          min="1"
                          value={editExamMaxMarks}
                          onChange={(e) => setEditExamMaxMarks(e.target.value)}
                          className="w-full h-9 px-3 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Deadline</label>
                        <input
                          type="datetime-local"
                          value={editExamDeadline}
                          onChange={(e) => setEditExamDeadline(e.target.value)}
                          className="w-full h-9 px-3 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Attachment ({editExamAttachmentName || "None selected"})
                        </label>
                        <input
                          key={editExamFileInputKey}
                          type="file"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setEditExamAttachmentName(e.target.files[0].name);
                            }
                          }}
                          className="w-full h-9 px-3 py-1.5 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white file:mr-2 file:py-0.5 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-[#7d9b76] file:text-white file:cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Instructions / Questions</label>
                      <textarea
                        rows={4}
                        value={editExamQuestions}
                        onChange={(e) => setEditExamQuestions(e.target.value)}
                        className="w-full p-3 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-850 bg-white resize-none font-semibold"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setEditingExamTarget(null)}
                        className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold transition hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-[#7d9b76] hover:bg-[#6c8766] text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-sm animate-none"
                      >
                        Save Changes
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            )}
          </AnimatePresence>


          {/* PROJECT GRADING MODAL */}
          <AnimatePresence>
            {gradingTarget && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white rounded-2xl border border-[#dce5d4] p-6 shadow-2xl w-full max-w-sm max-h-[90vh] overflow-y-auto"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="font-display text-base font-bold text-slate-800">
                      {gradingTarget.type === "member" ? "Grade Student Project" : "Grade Team Project"}
                    </h3>
                    <button
                      onClick={() => setGradingTarget(null)}
                      className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleProjectGradeSubmit} className="py-4 space-y-4">
                    <div className="p-3 bg-[#faf8f3] rounded-xl border border-[#dce5d4]/40 text-xs font-semibold text-slate-700">
                      Grading: <span className="font-bold text-slate-800">{gradingTarget.name}</span> 
                      {gradingTarget.type === "team" && <span className="text-[10px] text-amber-600 block mt-1">This will update project grades for all members of the team.</span>}
                    </div>

                    {/* Component Name */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Grade Name / Component *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Update 1, Viva, Final Presentation"
                        value={gradeComponentName}
                        onChange={(e) => setGradeComponentName(e.target.value)}
                        className="w-full h-9 px-3 border border-[#dce5d4] rounded-xl text-xs bg-[#faf8f3] focus:outline-none focus:ring-1 focus:ring-[#7d9b76]"
                      />
                      <div className="flex gap-1.5 flex-wrap pt-1.5">
                        {["Update 1", "Viva 1", "Final Update", "Report"].map((sugg) => (
                          <button
                            key={sugg}
                            type="button"
                            onClick={() => setGradeComponentName(sugg)}
                            className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[9px] font-semibold text-slate-500 cursor-pointer"
                          >
                            {sugg}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Marks Obtained & Max Marks */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Marks Obtained *
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          required
                          value={gradeObtained}
                          onChange={(e) => setGradeObtained(e.target.value)}
                          className="w-full h-9 px-3 border border-[#dce5d4] rounded-xl text-xs font-mono font-bold bg-[#faf8f3] focus:outline-none focus:ring-1 focus:ring-[#7d9b76]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Max Marks *
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          required
                          value={gradeMax}
                          onChange={(e) => setGradeMax(e.target.value)}
                          className="w-full h-9 px-3 border border-[#dce5d4] rounded-xl text-xs font-mono font-bold bg-[#faf8f3] focus:outline-none focus:ring-1 focus:ring-[#7d9b76]"
                        />
                      </div>
                    </div>

                    {/* Feedback */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Feedback Notes (Optional)
                      </label>
                      <textarea
                        placeholder="Good teamwork, normalization is solid..."
                        value={gradeFeedback}
                        onChange={(e) => setGradeFeedback(e.target.value)}
                        rows={3}
                        className="w-full p-3 border border-[#dce5d4] rounded-xl text-xs bg-[#faf8f3] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] resize-none"
                      />
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setGradingTarget(null)}
                        className="px-4 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-full bg-[#7d9b76] text-white text-xs font-semibold hover:bg-[#6b8865] transition cursor-pointer"
                      >
                        Submit Grade
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* CREATE TEAM MANUALLY MODAL */}
          <AnimatePresence>
            {isCreateTeamOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white rounded-2xl border border-[#dce5d4] p-6 shadow-2xl w-full max-w-md max-h-[85vh] flex flex-col"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
                    <h3 className="font-display text-base font-bold text-slate-800">
                      Create Course Project Team
                    </h3>
                    <button
                      onClick={() => setIsCreateTeamOpen(false)}
                      className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleCreateTeamSubmit} className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
                    {/* Team Name */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Team Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Hexa Coders"
                        value={newTeamName}
                        onChange={(e) => setNewTeamName(e.target.value)}
                        className="w-full h-9 px-3 border border-[#dce5d4] rounded-xl text-xs bg-[#faf8f3] focus:outline-none focus:ring-1 focus:ring-[#7d9b76]"
                      />
                    </div>

                    {/* Leader Select */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Select Team Leader *
                      </label>
                      <select
                        required
                        value={newTeamLeaderEmail}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNewTeamLeaderEmail(val);
                          // Ensure leader is not in members list
                          setNewTeamMembersEmails(prev => prev.filter(email => email !== val));
                        }}
                        className="w-full h-9 px-3 border border-[#dce5d4] rounded-xl text-xs bg-[#faf8f3] focus:outline-none focus:ring-1 focus:ring-[#7d9b76]"
                      >
                        <option value="">-- Select Student --</option>
                        {unassignedStudents.map(s => (
                          <option key={s.id} value={s.email}>{s.name} ({s.id})</option>
                        ))}
                      </select>
                    </div>

                    {/* Members Checkboxes */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Select Team Members
                      </label>
                      
                      <div className="border border-[#dce5d4] rounded-xl p-3 bg-[#faf8f3] max-h-44 overflow-y-auto space-y-2">
                        {unassignedStudents
                          .filter(s => s.email !== newTeamLeaderEmail)
                          .map((student) => {
                            const isChecked = newTeamMembersEmails.includes(student.email);
                            return (
                              <label key={student.id} className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => {
                                    if (isChecked) {
                                      setNewTeamMembersEmails(prev => prev.filter(e => e !== student.email));
                                    } else {
                                      setNewTeamMembersEmails(prev => [...prev, student.email]);
                                    }
                                  }}
                                  className="rounded text-[#7d9b76] focus:ring-[#7d9b76]"
                                />
                                <span>{student.name} ({student.id})</span>
                              </label>
                            );
                          })}
                        
                        {unassignedStudents.filter(s => s.email !== newTeamLeaderEmail).length === 0 && (
                          <p className="text-[10px] text-slate-400 italic text-center py-4">No other unassigned students available.</p>
                        )}
                      </div>
                    </div>

                    {/* Submit Bar */}
                    <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 shrink-0">
                      <button
                        type="button"
                        onClick={() => setIsCreateTeamOpen(false)}
                        className="px-4 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-full bg-[#7d9b76] text-white text-xs font-semibold hover:bg-[#6b8865] transition cursor-pointer"
                      >
                        Create Team
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* EDIT TEAM MODAL */}
          <AnimatePresence>
            {editingTeamTarget && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white rounded-2xl border border-[#dce5d4] p-6 shadow-2xl w-full max-w-md max-h-[85vh] flex flex-col"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
                    <h3 className="font-display text-base font-bold text-slate-800">
                      Edit Project Team: {editingTeamTarget.teamName}
                    </h3>
                    <button
                      onClick={() => setEditingTeamTarget(null)}
                      className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleEditTeamSubmit} className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
                    {/* Team Name */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Team Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Hexa Coders"
                        value={editTeamName}
                        onChange={(e) => setEditTeamName(e.target.value)}
                        className="w-full h-9 px-3 border border-[#dce5d4] rounded-xl text-xs bg-[#faf8f3] focus:outline-none focus:ring-1 focus:ring-[#7d9b76]"
                      />
                    </div>

                    {/* Team Leader Select */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Select Team Leader *
                      </label>
                      <select
                        required
                        value={editTeamLeaderEmail}
                        onChange={(e) => setEditTeamLeaderEmail(e.target.value)}
                        className="w-full h-9 px-3 border border-[#dce5d4] rounded-xl text-xs bg-[#faf8f3] focus:outline-none focus:ring-1 focus:ring-[#7d9b76]"
                      >
                        <option value="">-- Select Team Leader --</option>
                        {editTeamMembersEmails.map(email => {
                          const student = students.find(s => s.email.trim().toLowerCase() === email.trim().toLowerCase());
                          return (
                            <option key={email} value={email}>
                              {student?.name || email} ({student?.id || "Member"})
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    {/* Current Members List */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Current Team Members ({editTeamMembersEmails.length})
                      </label>
                      <div className="border border-[#dce5d4] rounded-xl p-3 bg-[#faf8f3] max-h-44 overflow-y-auto space-y-2">
                        {editTeamMembersEmails.map((email) => {
                          const cleanEmail = email.trim().toLowerCase();
                          const isLeader = cleanEmail === editTeamLeaderEmail.trim().toLowerCase();
                          const student = students.find(s => s.email.trim().toLowerCase() === cleanEmail);
                          const canRemove = !isLeader && editTeamMembersEmails.length > 1;

                          return (
                            <div key={email} className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 bg-white border border-[#dce5d4]/40 p-2 rounded-lg">
                              <div className="flex items-center gap-1.5 min-w-0">
                                {isLeader && <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />}
                                <span className="truncate">{student?.name || email} ({student?.id || "Invited"})</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveMemberFromEditState(email)}
                                disabled={!canRemove}
                                className="p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-slate-400 cursor-pointer transition shrink-0"
                                title={isLeader ? "Cannot remove the leader" : editTeamMembersEmails.length <= 1 ? "A team must have at least one member" : "Remove member"}
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })}
                        {editTeamMembersEmails.length === 0 && (
                          <p className="text-[10px] text-slate-400 italic text-center py-4">No members in this team.</p>
                        )}
                      </div>
                    </div>

                    {/* Add Member section */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Add New Member
                      </label>
                      <div className="flex items-center gap-2">
                        <select
                          value={editSelectedUnassignedEmail}
                          onChange={(e) => setEditSelectedUnassignedEmail(e.target.value)}
                          className="flex-1 h-9 px-3 border border-[#dce5d4] rounded-xl text-xs bg-[#faf8f3] focus:outline-none focus:ring-1 focus:ring-[#7d9b76]"
                        >
                          <option value="">Select Student to Add</option>
                          {availableToEditAdd.map(s => (
                            <option key={s.id} value={s.email}>{s.name} ({s.id})</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={handleAddMemberToEditState}
                          disabled={!editSelectedUnassignedEmail}
                          className="h-9 px-4 rounded-xl bg-[#7d9b76] hover:bg-[#6b8865] text-white text-xs font-bold disabled:opacity-40 cursor-pointer transition"
                        >
                          Add
                        </button>
                      </div>
                    </div>

                    {/* Submit Bar */}
                    <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingTeamTarget(null)}
                        className="px-4 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-full bg-[#7d9b76] text-white text-xs font-semibold hover:bg-[#6b8865] transition cursor-pointer"
                      >
                        Save Changes
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

        </div>
      </main>
      <MobileTabBar />
    </div>
  );
}

function relativeTime(date: Date): string {
  const diff = Date.now() - date.getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return date.toLocaleDateString();
}
