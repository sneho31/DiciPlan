import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  BookOpen,
  Calendar,
  Users,
  ShieldAlert,
  Search,
  Plus,
  Edit2,
  Trash2,
  AlertTriangle,
  Check,
  RefreshCw,
  Clock,
  Megaphone,
  UserMinus,
  UserCheck,
  ArrowRight,
  ShieldCheck,
  Layers,
  Sparkles,
  Image as ImageIcon,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import {
  getAdminCourses,
  saveAdminCourse,
  deleteAdminCourse,
  getAdminSections,
  saveAdminSection,
  deleteAdminSection,
  getAdminUsers,
  saveAdminUser,
  deleteAdminUser,
  getGlobalAnnouncements,
  saveGlobalAnnouncement,
  deleteGlobalAnnouncement,
  getAdminAuditLogs,
  clearAdminAuditLogs,
  resetAdminDatabase,
  logAdminAction,
  type AdminUser,
  type GlobalAnnouncement,
  type AuditLog
} from "@/data/mockAdmin";
import type { CatalogueCourse } from "@/data/mockCatalogue";
import type { CourseOffering } from "@/data/mockRoutine";
import { getDoubtsFor, doubtsDb as sectionDoubts, announcementsDb as sectionAnnouncements, deleteDoubt, deleteDoubtAnswer, deleteAnnouncement } from "@/data/mockSection";
import { blogPosts as allBlogs, comments as allComments, deleteBlogPost, deleteComment } from "@/data/mockBlog";
import { addPracticeProblemToDb, saveSyllabusToStorage, syllabusByCourse, type Difficulty, practiceTopicsFor, practiceProblemsForTopic, deletePracticeProblem, updatePracticeProblem, renameSyllabusTopic, deleteSyllabusTopic, updateSyllabusTopic, TOPIC_DIFFICULTY_DATABASE, saveTopicDifficultyToStorage } from "@/data/mockPractice";
import { addPost as publishBlogPost, encodeCourseCode } from "@/lib/blog";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setImage: (val: string | undefined) => void) => {
  const file = e.target.files?.[0];
  if (file) {
    if (file.size > 500 * 1024) {
      toast.error("File is too large. Please upload an image under 500KB.");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  }
};

interface AdminDashboardProps {
  view: string;
}

export function AdminDashboard({ view }: AdminDashboardProps) {
  const activeTab = view;
  const [forceUpdate, setForceUpdate] = useState(0);

  // --- STATE LISTS ---
  const courses = useMemo(() => getAdminCourses(), [forceUpdate]);
  const sections = useMemo(() => getAdminSections(), [forceUpdate]);
  const users = useMemo(() => getAdminUsers(), [forceUpdate]);
  const globalAnnouncements = useMemo(() => getGlobalAnnouncements(), [forceUpdate]);
  const auditLogs = useMemo(() => getAdminAuditLogs(), [forceUpdate]);

  // --- SEARCH STATES ---
  const [searchQuery, setSearchQuery] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState<"all" | "student" | "faculty">("all");
  const [sectionCourseFilter, setSectionCourseFilter] = useState("all");


  // --- SUB-TAB & NEW FORM STATES ---
  const [modSubTab, setModSubTab] = useState<"blogs" | "comments" | "doubts">("blogs");
  const [expandedDoubtId, setExpandedDoubtId] = useState<string | null>(null);
  const [manageSubTab, setManageSubTab] = useState<"blogs" | "syllabus" | "practice">("blogs");

  // Blog Publish Form State
  const [newBlogTitle, setNewBlogTitle] = useState("");
  const [newBlogBody, setNewBlogBody] = useState("");
  const [newBlogCourse, setNewBlogCourse] = useState("");
  const [newBlogTags, setNewBlogTags] = useState("");
  const [newBlogCurated, setNewBlogCurated] = useState(false);

  // Course drill-down states
  const [selectedCourseForTopics, setSelectedCourseForTopics] = useState<CatalogueCourse | null>(null);
  const [selectedTopicForProblems, setSelectedTopicForProblems] = useState<{ id: string; topic: string; term: "mid" | "final" } | null>(null);

  // New topics and problems forms
  const [newDrillTopic, setNewDrillTopic] = useState("");
  const [newDrillProblemQuestion, setNewDrillProblemQuestion] = useState("");
  const [newDrillProblemAnswer, setNewDrillProblemAnswer] = useState("");
  const [newDrillProblemDifficulty, setNewDrillProblemDifficulty] = useState<Difficulty>("Med");
  const [newDrillProblemQuestionImage, setNewDrillProblemQuestionImage] = useState<string | undefined>(undefined);
  const [newDrillProblemAnswerImage, setNewDrillProblemAnswerImage] = useState<string | undefined>(undefined);

  // Inline edit states
  const [editingTopicName, setEditingTopicName] = useState<string | null>(null);
  const [editTopicValue, setEditTopicValue] = useState("");
  const [newDrillTopicDifficulty, setNewDrillTopicDifficulty] = useState<Difficulty>("Med");
  const [editTopicDifficulty, setEditTopicDifficulty] = useState<Difficulty>("Med");
  const [editingProblemId, setEditingProblemId] = useState<string | null>(null);
  const [editProblemQuestion, setEditProblemQuestion] = useState("");
  const [editProblemAnswer, setEditProblemAnswer] = useState("");
  const [editProblemDifficulty, setEditProblemDifficulty] = useState<Difficulty>("Med");
  const [editProblemQuestionImage, setEditProblemQuestionImage] = useState<string | undefined>(undefined);
  const [editProblemAnswerImage, setEditProblemAnswerImage] = useState<string | undefined>(undefined);

  // --- FORM MODAL STATES ---
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [courseForm, setCourseForm] = useState<Partial<CatalogueCourse>>({});
  const [editingCourseCode, setEditingCourseCode] = useState<string | null>(null);

  const [isSectionModalOpen, setIsSectionModalOpen] = useState(false);
  const [sectionForm, setSectionForm] = useState<Partial<CourseOffering>>({
    program: "BSCSE",
    rooms: ["405"],
    days: ["Sun"],
    times: ["08:30 AM - 09:50 AM"],
    credit: 3
  });
  const [editingSectionKey, setEditingSectionKey] = useState<{ code: string; sec: string } | null>(null);
  const [courseSearchQuery, setCourseSearchQuery] = useState("");
  const [isCourseDropdownOpen, setIsCourseDropdownOpen] = useState(false);
  const [facultySearchQuery, setFacultySearchQuery] = useState("");
  const [isFacultyDropdownOpen, setIsFacultyDropdownOpen] = useState(false);

  useEffect(() => {
    if (!isSectionModalOpen) {
      setCourseSearchQuery("");
      setIsCourseDropdownOpen(false);
      setFacultySearchQuery("");
      setIsFacultyDropdownOpen(false);
    }
  }, [isSectionModalOpen]);

  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userForm, setUserForm] = useState<Partial<AdminUser>>({ role: "faculty", status: "active" });
  const [editingUserId, setEditingUserId] = useState<string | null>(null);

  const [isAnnModalOpen, setIsAnnModalOpen] = useState(false);
  const [annForm, setAnnForm] = useState<Partial<GlobalAnnouncement>>({ active: true, targetAudience: "all" });
  const [editingAnnId, setEditingAnnId] = useState<string | null>(null);

  // --- FILTERED DATASETS ---
  const filteredCourses = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return courses;
    return courses.filter(
      c => c.code.toLowerCase().includes(q) ||
           c.title.toLowerCase().includes(q) ||
           c.department.toLowerCase().includes(q)
    );
  }, [courses, searchQuery]);

  const filteredSections = useMemo(() => {
    let list = sections;
    if (sectionCourseFilter !== "all") {
      list = list.filter(s => s.course_code === sectionCourseFilter);
    }
    const q = searchQuery.toLowerCase().trim();
    if (!q) return list;
    return list.filter(
      s => s.course_code.toLowerCase().includes(q) ||
           s.title.toLowerCase().includes(q) ||
           s.section.toLowerCase().includes(q) ||
           s.faculty_name.toLowerCase().includes(q)
    );
  }, [sections, searchQuery, sectionCourseFilter]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    let list = users;
    if (userRoleFilter !== "all") {
      list = list.filter(u => u.role === userRoleFilter);
    }
    if (!q) return list;
    return list.filter(
      u => u.name.toLowerCase().includes(q) ||
           u.email.toLowerCase().includes(q) ||
           (u.initials && u.initials.toLowerCase().includes(q))
    );
  }, [users, searchQuery, userRoleFilter]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return auditLogs;
    return auditLogs.filter(
      l => l.action.toLowerCase().includes(q) ||
           l.user.toLowerCase().includes(q) ||
           (l.details && l.details.toLowerCase().includes(q))
    );
  }, [auditLogs, searchQuery]);

  // --- HANDLERS ---
  const handleSaveCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.code || !courseForm.title) return;
    saveAdminCourse(courseForm as CatalogueCourse);
    toast.success(editingCourseCode ? "Course updated successfully!" : "Course created successfully!");
    setIsCourseModalOpen(false);
    setCourseForm({});
    setEditingCourseCode(null);
    setForceUpdate(f => f + 1);
  };

  const handleDeleteCourse = (code: string) => {
    if (confirm(`Are you sure you want to delete course ${code}?`)) {
      deleteAdminCourse(code);
      toast.success("Course deleted successfully.");
      setForceUpdate(f => f + 1);
    }
  };

  const isLabCourse = () => {
    if (!sectionForm.course_code) return false;
    const selectedCourse = courses.find(c => c.code === sectionForm.course_code);
    if (!selectedCourse) return false;
    return selectedCourse.credit === 1 || 
           /lab/i.test(selectedCourse.title) || 
           /laboratory/i.test(selectedCourse.title);
  };

  const getSelectedDayValue = () => {
    if (!sectionForm.days || sectionForm.days.length === 0) return "";
    if (sectionForm.days.length === 2) {
      const d1 = sectionForm.days[0].toLowerCase();
      const d2 = sectionForm.days[1].toLowerCase();
      if (d1.startsWith("sat") && d2.startsWith("tue")) return "Sat - Tues";
      if (d1.startsWith("sun") && d2.startsWith("wed")) return "Sun - Wed";
      return sectionForm.days.join(" - ");
    }
    const day = sectionForm.days[0].toLowerCase();
    if (day.startsWith("sat")) return "Saturday";
    if (day.startsWith("sun")) return "Sunday";
    if (day.startsWith("mon")) return "Monday";
    if (day.startsWith("tue")) return "Tuesday";
    if (day.startsWith("wed")) return "Wednesday";
    if (day.startsWith("fri")) return "Friday";
    return sectionForm.days[0];
  };

  const handleDayChange = (val: string) => {
    if (val === "Sat - Tues") {
      setSectionForm({ ...sectionForm, days: ["Sat", "Tue"] });
    } else if (val === "Sun - Wed") {
      setSectionForm({ ...sectionForm, days: ["Sun", "Wed"] });
    } else {
      const mapping: Record<string, string> = {
        "Saturday": "Sat",
        "Sunday": "Sun",
        "Monday": "Mon",
        "Tuesday": "Tue",
        "Wednesday": "Wed",
        "Friday": "Fri"
      };
      const shortDay = mapping[val] || val;
      setSectionForm({ ...sectionForm, days: [shortDay] });
    }
  };

  const getSelectedTimeValue = () => {
    if (!sectionForm.times || sectionForm.times.length === 0) return "";
    return sectionForm.times[0];
  };

  const handleTimeChange = (val: string) => {
    const isLab = isLabCourse();
    if (isLab) {
      setSectionForm({ ...sectionForm, times: [val] });
    } else {
      setSectionForm({ ...sectionForm, times: [val, val] });
    }
  };

  const handleCourseSelect = (courseCode: string) => {
    const selectedCourse = courses.find(c => c.code === courseCode);
    const isLab = selectedCourse ? (selectedCourse.credit === 1 || /lab/i.test(selectedCourse.title) || /laboratory/i.test(selectedCourse.title)) : false;
    
    setSectionForm({
      ...sectionForm,
      course_code: courseCode,
      days: isLab ? ["Sun"] : ["Sun", "Wed"],
      times: isLab ? ["08:30 AM - 11:00 AM"] : ["08:30 AM - 09:50 AM", "08:30 AM - 09:50 AM"]
    });
  };

  const handleSaveSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sectionForm.course_code || !sectionForm.section || !sectionForm.faculty_name) return;

    // Resolve course title and credit
    const courseObj = courses.find(c => c.code === sectionForm.course_code);
    const finalSection: CourseOffering = {
      program: sectionForm.program || "BSCSE",
      course_code: sectionForm.course_code,
      title: courseObj ? courseObj.title : "Untitled Course",
      section: sectionForm.section,
      rooms: sectionForm.rooms || ["405"],
      days: sectionForm.days || ["Sun"],
      times: sectionForm.times || ["08:30 AM - 09:50 AM"],
      faculty_name: sectionForm.faculty_name,
      faculty_initial: sectionForm.faculty_initial || "TBA",
      credit: courseObj ? courseObj.credit : 3
    };

    saveAdminSection(finalSection);
    toast.success(editingSectionKey ? "Section updated successfully!" : "Section created successfully!");
    setIsSectionModalOpen(false);
    setSectionForm({
      program: "BSCSE",
      rooms: ["405"],
      days: ["Sun"],
      times: ["08:30 AM - 09:50 AM"],
      credit: 3
    });
    setEditingSectionKey(null);
    setForceUpdate(f => f + 1);
  };

  const handleDeleteSection = (code: string, sec: string) => {
    if (confirm(`Are you sure you want to delete section ${code} (Sec ${sec})?`)) {
      deleteAdminSection(code, sec);
      toast.success("Section deleted successfully.");
      setForceUpdate(f => f + 1);
    }
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userForm.name || !userForm.email) return;

    const finalUser: AdminUser = {
      id: userForm.id || `usr-${Date.now()}`,
      name: userForm.name,
      email: userForm.email,
      initials: userForm.role === "faculty" ? userForm.initials || userForm.name.split(" ").map(n => n[0]).join("").toUpperCase() : undefined,
      role: userForm.role || "faculty",
      status: userForm.status || "active",
      department: userForm.department || "CSE"
    };

    saveAdminUser(finalUser);
    toast.success(editingUserId ? "User updated successfully!" : "User created successfully!");
    setIsUserModalOpen(false);
    setUserForm({ role: "faculty", status: "active" });
    setEditingUserId(null);
    setForceUpdate(f => f + 1);
  };

  const handleDeleteUser = (id: string) => {
    if (confirm("Are you sure you want to delete this user profile?")) {
      deleteAdminUser(id);
      toast.success("User deleted successfully.");
      setForceUpdate(f => f + 1);
    }
  };

  const handleToggleUserStatus = (user: AdminUser) => {
    const nextStatus = user.status === "active" ? "suspended" : "active";
    saveAdminUser({ ...user, status: nextStatus });
    toast.success(`User account status updated to ${nextStatus}.`);
    setForceUpdate(f => f + 1);
  };

  const handleSaveAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annForm.title || !annForm.content) return;

    const finalAnn: GlobalAnnouncement = {
      id: annForm.id || `gann-${Date.now()}`,
      title: annForm.title,
      content: annForm.content,
      createdAt: annForm.createdAt || new Date().toISOString(),
      active: annForm.active !== undefined ? annForm.active : true,
      authorName: annForm.authorName || "System Administrator",
      scheduledFor: annForm.scheduledFor,
      targetAudience: annForm.targetAudience || "all"
    };

    saveGlobalAnnouncement(finalAnn);
    toast.success(editingAnnId ? "Announcement updated successfully!" : "Global Announcement broadcasted!");
    setIsAnnModalOpen(false);
    setAnnForm({ active: true, targetAudience: "all" });
    setEditingAnnId(null);
    setForceUpdate(f => f + 1);
  };

  const handleDeleteAnn = (id: string) => {
    if (confirm("Are you sure you want to delete this announcement?")) {
      deleteGlobalAnnouncement(id);
      toast.success("Announcement deleted.");
      setForceUpdate(f => f + 1);
    }
  };

  const handleToggleAnnActive = (ann: GlobalAnnouncement) => {
    saveGlobalAnnouncement({ ...ann, active: !ann.active });
    toast.success(ann.active ? "Announcement deactivated." : "Announcement activated & broadcasted.");
    setForceUpdate(f => f + 1);
  };

  // Delete Student Doubt
  const handleDeleteSectionDoubt = (id: string) => {
    if (confirm("Are you sure you want to delete this student doubt?")) {
      const idx = sectionDoubts.findIndex(d => d.id === id);
      if (idx !== -1) {
        sectionDoubts.splice(idx, 1);
        logAdminAction("MODERATE_DOUBT_DELETE", "Administrator", `Moderated and deleted student doubt ID ${id}.`);
        toast.success("Student doubt deleted successfully.");
        setForceUpdate(f => f + 1);
      }
    }
  };

  // Delete Section Announcement
  const handleDeleteSectionAnnouncement = (id: string) => {
    if (confirm("Are you sure you want to delete this section announcement?")) {
      const idx = sectionAnnouncements.findIndex(a => a.id === id);
      if (idx !== -1) {
        sectionAnnouncements.splice(idx, 1);
        logAdminAction("MODERATE_ANNOUNCEMENT_DELETE", "Administrator", `Moderated and deleted section announcement ID ${id}.`);
        toast.success("Section announcement deleted.");
        setForceUpdate(f => f + 1);
      }
    }
  };

  const handleClearLogs = () => {
    if (confirm("Are you sure you want to clear the audit logs terminal?")) {
      clearAdminAuditLogs();
      toast.success("Audit logs cleared.");
      setForceUpdate(f => f + 1);
    }
  };

  const handleResetDatabase = () => {
    if (confirm("CAUTION: This will wipe all system courses, sections, user lists, announcements, and logs to factory defaults. Proceed?")) {
      resetAdminDatabase();
      toast.success("System databases reset successfully! Reloading...");
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    }
  };

  // Seeding simulated statistics
  const seedSimulatedActivity = () => {
    logAdminAction("SIMULATION_RUN", "Administrator", "Triggered bulk simulation seeding. Generated 15 submissions & CT entries.");
    toast.success("Simulated active section records generated in background!");
    setForceUpdate(f => f + 1);
  };

  return (
    <div className="space-y-6">
      {/* Top Header info */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-rose-600 bg-rose-50 px-2 py-0.5 rounded inline-block">
            System Console Admin mode
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-800 mt-2">
            Control Tower Portal
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">
            Manage course catalog schemas, section enrollments, faculty directories, doubt forums, and audit logs.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleResetDatabase}
            className="h-9 px-4 rounded-full border border-rose-200 text-rose-650 hover:bg-rose-50 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset DB
          </button>
          <button
            onClick={seedSimulatedActivity}
            className="h-9 px-4 rounded-full bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Seed Simulation
          </button>
        </div>
      </div>

      {/* Tabs panels */}
      <AnimatePresence mode="wait">
        {activeTab === "overview" && (
          <motion.div
            key="overview-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Courses</div>
                  <div className="text-2xl font-bold text-slate-800 mt-0.5">{courses.length}</div>
                </div>
              </div>
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Sections</div>
                  <div className="text-2xl font-bold text-slate-800 mt-0.5">{sections.length}</div>
                </div>
              </div>
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">User Directory</div>
                  <div className="text-2xl font-bold text-slate-800 mt-0.5">{users.length}</div>
                </div>
              </div>
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                  <Megaphone className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Global Banners</div>
                  <div className="text-2xl font-bold text-slate-800 mt-0.5">{globalAnnouncements.length}</div>
                </div>
              </div>
            </div>

            {/* Logs Terminal & Status Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Audit logs: Terminal look */}
              <div className="lg:col-span-8 bg-[#0b0f19] rounded-2xl border border-slate-800 p-5 shadow-lg flex flex-col h-[400px]">
                <div className="flex justify-between items-center pb-4 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-500" />
                    <span className="w-3 h-3 rounded-full bg-amber-500" />
                    <span className="w-3 h-3 rounded-full bg-emerald-500" />
                    <span className="text-xs font-mono font-bold text-slate-400 ml-2">SYSTEM_AUDIT_LOG@DISCIPLAN</span>
                  </div>
                  <button
                    onClick={handleClearLogs}
                    className="text-[10px] text-slate-500 hover:text-slate-300 font-mono underline cursor-pointer"
                  >
                    Clear Terminal
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto font-mono text-[11px] text-[#4af626] p-3 space-y-2.5 no-scrollbar mt-3">
                  {auditLogs.length === 0 ? (
                    <p className="text-slate-600 italic">No events recorded in system log terminal.</p>
                  ) : (
                    auditLogs.map((log) => (
                      <div key={log.id} className="leading-relaxed">
                        <span className="text-slate-500">[{new Date(log.timestamp).toLocaleTimeString()}]</span>{" "}
                        <span className="text-[#00c5ff] font-bold">{log.action}</span>{" "}
                        <span className="text-slate-300">by {log.user}:</span>{" "}
                        <span className="text-white">{log.details}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Status Chart & Summary info */}
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Database Status</h3>
                
                <div className="space-y-3 pt-2">
                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>Course Catalog coverage</span>
                      <span className="text-indigo-650 text-indigo-600">80%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-100 mt-1.5 overflow-hidden">
                      <div className="h-full bg-indigo-500 rounded-full" style={{ width: "80%" }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>Faculty allocation</span>
                      <span className="text-emerald-650 text-emerald-600">100%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-100 mt-1.5 overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: "100%" }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>Roster verification status</span>
                      <span className="text-amber-650 text-amber-600">92%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-100 mt-1.5 overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: "92%" }} />
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 mt-2 space-y-2 text-xs">
                  <div className="flex items-center justify-between font-semibold text-slate-650">
                    <span className="text-slate-400">Section Roster limits:</span>
                    <span className="text-slate-700 font-bold">40 students / sec</span>
                  </div>
                  <div className="flex items-center justify-between font-semibold text-slate-650">
                    <span className="text-slate-400">System Database:</span>
                    <span className="text-emerald-600 font-bold flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> Healthy
                    </span>
                  </div>
                </div>
              </div>

            </div>
          </motion.div>
        )}

        {activeTab === "courses" && (
          <motion.div
            key="courses-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {selectedTopicForProblems ? (
              /* ========================================================
                 DRILL-DOWN LEVEL 2: PRACTICE PROBLEMS FOR TOPIC
                 ======================================================== */
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Breadcrumbs */}
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-505 text-slate-500">
                  <button
                    onClick={() => {
                      setSelectedCourseForTopics(null);
                      setSelectedTopicForProblems(null);
                    }}
                    className="hover:text-slate-800 hover:underline cursor-pointer"
                  >
                    Courses
                  </button>
                  <span>/</span>
                  <button
                    onClick={() => setSelectedTopicForProblems(null)}
                    className="hover:text-slate-800 hover:underline cursor-pointer"
                  >
                    {selectedCourseForTopics?.code} Topics
                  </button>
                  <span>/</span>
                  <span className="text-slate-800 font-bold">{selectedTopicForProblems.topic}</span>
                </div>

                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-105 pb-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-slate-800">
                      Problems for: {selectedTopicForProblems.topic}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Manage practice questions, detailed answers, and difficulty levels for this topic.
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedTopicForProblems(null)}
                    className="h-9 px-4 rounded-full border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition cursor-pointer"
                  >
                    Back to Topics
                  </button>
                </div>

                {/* Add Practice Problem Form */}
                <div className="bg-[#fafaf8] border border-slate-200 rounded-2xl p-5 space-y-4 max-w-3xl">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    Upload New Practice Problem
                  </h4>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newDrillProblemQuestion.trim() || !newDrillProblemAnswer.trim()) return;
                      const topicKey = selectedTopicForProblems.topic.toLowerCase().replace(/[^a-z0-9]+/g, "-");
                      addPracticeProblemToDb(
                        topicKey,
                        newDrillProblemQuestion.trim(),
                        newDrillProblemAnswer.trim(),
                        newDrillProblemDifficulty,
                        newDrillProblemQuestionImage,
                        newDrillProblemAnswerImage
                      );
                      logAdminAction("PRACTICE_PROBLEM_UPLOAD", "Administrator", `Uploaded practice problem for topic "${selectedTopicForProblems.topic}" under course ${selectedCourseForTopics?.code}.`);
                      toast.success("Practice problem uploaded successfully!");
                      setNewDrillProblemQuestion("");
                      setNewDrillProblemAnswer("");
                      setNewDrillProblemDifficulty("Med");
                      setNewDrillProblemQuestionImage(undefined);
                      setNewDrillProblemAnswerImage(undefined);
                      setForceUpdate(f => f + 1);
                    }}
                    className="space-y-3"
                  >
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Question *</label>
                      <textarea
                        required
                        rows={2}
                        value={newDrillProblemQuestion}
                        onChange={(e) => setNewDrillProblemQuestion(e.target.value)}
                        placeholder="e.g. Write a function to check if a binary tree is balanced."
                        className="w-full p-3 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none bg-white resize-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Detailed Answer *</label>
                      <textarea
                        required
                        rows={3}
                        value={newDrillProblemAnswer}
                        onChange={(e) => setNewDrillProblemAnswer(e.target.value)}
                        placeholder="e.g. A tree is balanced if the height difference of left and right subtrees is at most 1..."
                        className="w-full p-3 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none bg-white resize-none"
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Question Image Upload */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Question Photo (Optional)</label>
                        <div className="flex items-center gap-3">
                          {newDrillProblemQuestionImage ? (
                            <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-205 bg-white group shadow-sm shrink-0">
                              <img src={newDrillProblemQuestionImage} alt="Question preview" className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => setNewDrillProblemQuestionImage(undefined)}
                                className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-[10px] font-bold cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                          ) : (
                            <label className="w-16 h-16 rounded-xl border border-dashed border-slate-300 hover:border-slate-400 bg-white flex flex-col items-center justify-center text-slate-400 hover:text-slate-550 transition cursor-pointer shrink-0">
                              <Upload className="w-4 h-4" />
                              <span className="text-[8px] font-bold mt-1 uppercase tracking-wider">Upload</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleFileChange(e, setNewDrillProblemQuestionImage)}
                                className="hidden"
                              />
                            </label>
                          )}
                          <span className="text-[10px] text-slate-400 font-medium leading-relaxed">
                            {newDrillProblemQuestionImage ? "Photo selected" : "Attach a picture helper (PNG/JPG < 500KB)"}
                          </span>
                        </div>
                      </div>

                      {/* Answer Image Upload */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Answer Photo (Optional)</label>
                        <div className="flex items-center gap-3">
                          {newDrillProblemAnswerImage ? (
                            <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-205 bg-white group shadow-sm shrink-0">
                              <img src={newDrillProblemAnswerImage} alt="Answer preview" className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => setNewDrillProblemAnswerImage(undefined)}
                                className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-[10px] font-bold cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                          ) : (
                            <label className="w-16 h-16 rounded-xl border border-dashed border-slate-300 hover:border-slate-400 bg-white flex flex-col items-center justify-center text-slate-400 hover:text-slate-550 transition cursor-pointer shrink-0">
                              <Upload className="w-4 h-4" />
                              <span className="text-[8px] font-bold mt-1 uppercase tracking-wider">Upload</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleFileChange(e, setNewDrillProblemAnswerImage)}
                                className="hidden"
                              />
                            </label>
                          )}
                          <span className="text-[10px] text-slate-400 font-medium leading-relaxed">
                            {newDrillProblemAnswerImage ? "Photo selected" : "Attach a picture helper (PNG/JPG < 500KB)"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Difficulty:</span>
                        <select
                          value={newDrillProblemDifficulty}
                          onChange={(e) => setNewDrillProblemDifficulty(e.target.value as Difficulty)}
                          className="h-8 px-2 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none bg-white cursor-pointer"
                        >
                          <option value="Easy">Easy</option>
                          <option value="Med">Medium</option>
                          <option value="Hard">Hard</option>
                        </select>
                      </div>
                      <button
                        type="submit"
                        className="h-9 px-4.5 bg-slate-900 hover:bg-slate-850 text-white text-xs font-bold rounded-full transition flex items-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <Plus className="w-3.5 h-3.5" /> Upload Problem
                      </button>
                    </div>
                  </form>
                </div>

                {/* Practice Problems List */}
                <div className="space-y-4">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    Existing Practice Problems ({practiceProblemsForTopic(selectedTopicForProblems.id, selectedTopicForProblems.topic, selectedTopicForProblems.term).length})
                  </h4>
                  {(() => {
                    const problems = practiceProblemsForTopic(
                      selectedTopicForProblems.id,
                      selectedTopicForProblems.topic,
                      selectedTopicForProblems.term
                    );
                    if (problems.length === 0) {
                      return <p className="text-xs text-slate-500 italic">No problems uploaded for this topic yet.</p>;
                    }
                    return problems.map((p, idx) => {
                      const isEditing = editingProblemId === p.id;
                      return (
                        <div
                          key={p.id}
                          className={cn(
                            "p-5 rounded-2xl border bg-white shadow-sm transition space-y-3",
                            isEditing ? "border-indigo-500 ring-1 ring-indigo-500/20" : "border-slate-200"
                          )}
                        >
                          {isEditing ? (
                            /* Problem Inline Editing Form */
                            <div className="space-y-3">
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Question</label>
                                <textarea
                                  value={editProblemQuestion}
                                  onChange={(e) => setEditProblemQuestion(e.target.value)}
                                  rows={2}
                                  className="w-full p-3 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none bg-white resize-none"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Answer</label>
                                <textarea
                                  value={editProblemAnswer}
                                  onChange={(e) => setEditProblemAnswer(e.target.value)}
                                  rows={3}
                                  className="w-full p-3 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none bg-white resize-none"
                                />
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                                {/* Edit Question Image Upload */}
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">Question Photo (Optional)</label>
                                  <div className="flex items-center gap-3">
                                    {editProblemQuestionImage ? (
                                      <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-205 bg-white group shadow-sm shrink-0">
                                        <img src={editProblemQuestionImage} alt="Question preview" className="w-full h-full object-cover" />
                                        <button
                                          type="button"
                                          onClick={() => setEditProblemQuestionImage(undefined)}
                                          className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-[10px] font-bold cursor-pointer"
                                        >
                                          Remove
                                        </button>
                                      </div>
                                    ) : (
                                      <label className="w-16 h-16 rounded-xl border border-dashed border-slate-300 hover:border-slate-400 bg-white flex flex-col items-center justify-center text-slate-400 hover:text-slate-550 transition cursor-pointer shrink-0">
                                        <Upload className="w-4 h-4" />
                                        <span className="text-[8px] font-bold mt-1 uppercase tracking-wider">Upload</span>
                                        <input
                                          type="file"
                                          accept="image/*"
                                          onChange={(e) => handleFileChange(e, setEditProblemQuestionImage)}
                                          className="hidden"
                                        />
                                      </label>
                                    )}
                                    <span className="text-[10px] text-slate-400 font-medium leading-relaxed">
                                      {editProblemQuestionImage ? "Photo selected" : "Attach a picture helper (PNG/JPG < 500KB)"}
                                    </span>
                                  </div>
                                </div>

                                {/* Edit Answer Image Upload */}
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">Answer Photo (Optional)</label>
                                  <div className="flex items-center gap-3">
                                    {editProblemAnswerImage ? (
                                      <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-205 bg-white group shadow-sm shrink-0">
                                        <img src={editProblemAnswerImage} alt="Answer preview" className="w-full h-full object-cover" />
                                        <button
                                          type="button"
                                          onClick={() => setEditProblemAnswerImage(undefined)}
                                          className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-[10px] font-bold cursor-pointer"
                                        >
                                          Remove
                                        </button>
                                      </div>
                                    ) : (
                                      <label className="w-16 h-16 rounded-xl border border-dashed border-slate-300 hover:border-slate-400 bg-white flex flex-col items-center justify-center text-slate-400 hover:text-slate-550 transition cursor-pointer shrink-0">
                                        <Upload className="w-4 h-4" />
                                        <span className="text-[8px] font-bold mt-1 uppercase tracking-wider">Upload</span>
                                        <input
                                          type="file"
                                          accept="image/*"
                                          onChange={(e) => handleFileChange(e, setEditProblemAnswerImage)}
                                          className="hidden"
                                        />
                                      </label>
                                    )}
                                    <span className="text-[10px] text-slate-400 font-medium leading-relaxed">
                                      {editProblemAnswerImage ? "Photo selected" : "Attach a picture helper (PNG/JPG < 500KB)"}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex justify-between items-center pt-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Difficulty:</span>
                                  <select
                                    value={editProblemDifficulty}
                                    onChange={(e) => setEditProblemDifficulty(e.target.value as Difficulty)}
                                    className="h-8 px-2 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none bg-white cursor-pointer"
                                  >
                                    <option value="Easy">Easy</option>
                                    <option value="Med">Medium</option>
                                    <option value="Hard">Hard</option>
                                  </select>
                                </div>
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => setEditingProblemId(null)}
                                    className="h-8 px-3 rounded-lg border border-slate-200 text-slate-505 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    onClick={() => {
                                      if (!editProblemQuestion.trim() || !editProblemAnswer.trim()) return;
                                      const success = updatePracticeProblem(
                                        p.topicId,
                                        selectedTopicForProblems.topic,
                                        selectedTopicForProblems.term,
                                        idx,
                                        editProblemQuestion.trim(),
                                        editProblemAnswer.trim(),
                                        editProblemDifficulty,
                                        editProblemQuestionImage,
                                        editProblemAnswerImage
                                      );
                                      if (success) {
                                        toast.success("Problem updated successfully!");
                                        setEditingProblemId(null);
                                        setForceUpdate(f => f + 1);
                                      } else {
                                        toast.error("Failed to update problem.");
                                      }
                                    }}
                                    className="h-8 px-3.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold cursor-pointer"
                                  >
                                    Save Changes
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            /* Problem Display View */
                            <div className="flex justify-between items-start gap-4">
                              <div className="space-y-2.5 flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[9px] font-bold uppercase tracking-wider">
                                    Q#{idx + 1}
                                  </span>
                                  <span
                                    className={cn(
                                      "px-2 py-0.5 rounded text-[9px] font-bold border uppercase tracking-wider",
                                      p.difficulty === "Easy" ? "bg-emerald-50 border-emerald-100 text-emerald-700" :
                                      p.difficulty === "Med" ? "bg-amber-50 border-amber-100 text-amber-700" :
                                      "bg-rose-50 border-rose-100 text-rose-700"
                                    )}
                                  >
                                    {p.difficulty}
                                  </span>
                                </div>
                                <h5 className="font-semibold text-sm text-slate-800 leading-relaxed">
                                  {p.question}
                                </h5>
                                {p.questionImage && (
                                  <div className="mt-2 rounded-xl overflow-hidden border border-slate-100 max-h-40 flex items-center justify-center bg-slate-55 w-fit">
                                    <img src={p.questionImage} alt="Question helper" className="max-h-40 object-contain rounded-lg" />
                                  </div>
                                )}
                                <div className="pt-2 border-t border-slate-100">
                                  <h6 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Answer Key:</h6>
                                  <pre className="whitespace-pre-wrap font-mono text-[11px] text-slate-605 bg-slate-50 p-3.5 rounded-xl border border-slate-100 leading-relaxed overflow-x-auto">
                                    {p.answer}
                                  </pre>
                                  {p.answerImage && (
                                    <div className="mt-2 rounded-xl overflow-hidden border border-slate-100 max-h-40 flex items-center justify-center bg-slate-55 w-fit">
                                      <img src={p.answerImage} alt="Answer helper" className="max-h-40 object-contain rounded-lg" />
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  onClick={() => {
                                    setEditingProblemId(p.id);
                                    setEditProblemQuestion(p.question);
                                    setEditProblemAnswer(p.answer);
                                    setEditProblemDifficulty(p.difficulty);
                                    setEditProblemQuestionImage(p.questionImage);
                                    setEditProblemAnswerImage(p.answerImage);
                                  }}
                                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition cursor-pointer"
                                  title="Edit practice problem"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm("Are you sure you want to delete this practice problem?")) {
                                      const success = deletePracticeProblem(
                                        p.topicId,
                                        selectedTopicForProblems.topic,
                                        selectedTopicForProblems.term,
                                        idx
                                      );
                                      if (success) {
                                        toast.success("Practice problem deleted.");
                                        setForceUpdate(f => f + 1);
                                      } else {
                                        toast.error("Failed to delete problem.");
                                      }
                                    }
                                  }}
                                  className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-500 hover:text-rose-650 transition cursor-pointer"
                                  title="Delete problem"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            ) : selectedCourseForTopics ? (
              /* ========================================================
                 DRILL-DOWN LEVEL 1: TOPICS FOR SELECTED COURSE
                 ======================================================== */
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Breadcrumbs */}
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <button
                    onClick={() => setSelectedCourseForTopics(null)}
                    className="hover:text-slate-800 hover:underline cursor-pointer"
                  >
                    Courses
                  </button>
                  <span>/</span>
                  <span className="text-slate-800 font-bold">{selectedCourseForTopics.code} Topics</span>
                </div>

                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-slate-800">
                      Syllabus Topics: {selectedCourseForTopics.code} - {selectedCourseForTopics.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Manage course syllabus topics. Click any topic to view and moderate its practice questions.
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedCourseForTopics(null)}
                    className="h-9 px-4 rounded-full border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition cursor-pointer"
                  >
                    Back to Courses
                  </button>
                </div>

                {/* Add Topic Inline Form */}
                <div className="bg-[#fafaf8] border border-slate-200 rounded-2xl p-5 space-y-4 max-w-xl">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    Add New Syllabus Topic
                  </h4>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      placeholder="e.g. Memory Management & Pointers"
                      value={newDrillTopic}
                      onChange={(e) => setNewDrillTopic(e.target.value)}
                      className="flex-1 h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none bg-white"
                    />
                    <div className="flex gap-2 shrink-0">
                      <select
                        value={newDrillTopicDifficulty}
                        onChange={(e) => setNewDrillTopicDifficulty(e.target.value as Difficulty)}
                        className="h-10 px-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none bg-white cursor-pointer"
                      >
                        <option value="Easy">Easy</option>
                        <option value="Med">Medium</option>
                        <option value="Hard">Hard</option>
                      </select>
                      <button
                        onClick={() => {
                          if (!newDrillTopic.trim()) return;
                          const topicName = newDrillTopic.trim();
                          if (!syllabusByCourse[selectedCourseForTopics.code]) {
                            syllabusByCourse[selectedCourseForTopics.code] = [];
                          }
                          syllabusByCourse[selectedCourseForTopics.code].push(topicName);
                          saveSyllabusToStorage();
                          
                          // Save difficulty
                          const diffKey = `${selectedCourseForTopics.code}:${topicName}`;
                          TOPIC_DIFFICULTY_DATABASE[diffKey] = newDrillTopicDifficulty;
                          saveTopicDifficultyToStorage();

                          logAdminAction("SYLLABUS_TOPIC_ADD", "Administrator", `Added syllabus topic "${topicName}" (${newDrillTopicDifficulty}) to ${selectedCourseForTopics.code}.`);
                          toast.success("Syllabus topic added!");
                          setNewDrillTopic("");
                          setNewDrillTopicDifficulty("Med");
                          setForceUpdate(f => f + 1);
                        }}
                        className="h-10 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition cursor-pointer shrink-0"
                      >
                        Add Topic
                      </button>
                    </div>
                  </div>
                </div>

                {/* Topics List Table/Cards */}
                <div className="space-y-4">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    Current Syllabus Topics ({(syllabusByCourse[selectedCourseForTopics.code] || []).length})
                  </h4>
                  {(() => {
                    const topics = practiceTopicsFor(selectedCourseForTopics.code);
                    if (topics.length === 0) {
                      return <p className="text-xs text-slate-400 italic">No syllabus topics recorded yet for this course.</p>;
                    }
                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {topics.map((t) => {
                          const isEditing = editingTopicName === t.topic;
                          return (
                            <div
                              key={t.id}
                              className={cn(
                                "flex flex-col justify-between rounded-2xl border p-4 bg-white shadow-sm transition",
                                isEditing ? "border-indigo-500 ring-1 ring-indigo-500/10" : "border-slate-200 hover:shadow-md"
                              )}
                            >
                              {isEditing ? (
                                /* Topic Rename Form */
                                <div className="space-y-3">
                                  <input
                                    type="text"
                                    value={editTopicValue}
                                    onChange={(e) => setEditTopicValue(e.target.value)}
                                    className="w-full h-8 px-2 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none"
                                  />
                                  <div className="flex gap-2 items-center justify-between">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Diff:</span>
                                      <select
                                        value={editTopicDifficulty}
                                        onChange={(e) => setEditTopicDifficulty(e.target.value as Difficulty)}
                                        className="h-7 px-1.5 border border-slate-200 rounded-md text-[10px] font-semibold focus:outline-none bg-white cursor-pointer"
                                      >
                                        <option value="Easy">Easy</option>
                                        <option value="Med">Medium</option>
                                        <option value="Hard">Hard</option>
                                      </select>
                                    </div>
                                    <div className="flex gap-2">
                                      <button
                                        onClick={() => setEditingTopicName(null)}
                                        className="h-7 px-2.5 rounded-md border border-slate-200 text-slate-505 text-[10px] font-semibold cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                      <button
                                        onClick={() => {
                                          if (!editTopicValue.trim()) return;
                                          const success = updateSyllabusTopic(
                                            selectedCourseForTopics.code,
                                            t.topic,
                                            editTopicValue.trim(),
                                            editTopicDifficulty
                                          );
                                          if (success) {
                                            toast.success("Topic updated successfully!");
                                            setEditingTopicName(null);
                                            setForceUpdate(f => f + 1);
                                          } else {
                                            toast.error("Failed to update topic.");
                                          }
                                        }}
                                        className="h-7 px-3 bg-indigo-600 text-white rounded-md text-[10px] font-semibold cursor-pointer"
                                      >
                                        Save
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                /* Topic Display Card */
                                <>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                                        {t.term === "mid" ? "Midterm" : "Final"}
                                      </span>
                                      <span
                                        className={cn(
                                          "px-2 py-0.5 rounded text-[8px] font-bold border uppercase tracking-wider",
                                          t.difficulty === "Easy" ? "bg-emerald-50 border-emerald-100 text-emerald-700" :
                                          t.difficulty === "Med" ? "bg-amber-50 border-amber-100 text-amber-700" :
                                          "bg-rose-50 border-rose-105 text-rose-700"
                                        )}
                                      >
                                        {t.difficulty}
                                      </span>
                                    </div>
                                    <button
                                      onClick={() => {
                                        setSelectedTopicForProblems({
                                          id: t.id,
                                          topic: t.topic,
                                          term: t.term
                                        });
                                      }}
                                      className="mt-3 font-display text-sm font-bold text-slate-800 text-left hover:text-indigo-650 hover:underline transition-colors w-full cursor-pointer leading-tight line-clamp-2"
                                    >
                                      {t.topic}
                                    </button>
                                  </div>

                                  <div className="mt-4 pt-3.5 border-t border-slate-100 flex justify-between items-center w-full">
                                    <span className="text-[11px] font-semibold text-slate-500">
                                      {t.problemCount} problems
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        onClick={() => {
                                          setEditingTopicName(t.topic);
                                          setEditTopicValue(t.topic);
                                          setEditTopicDifficulty(t.difficulty);
                                        }}
                                        className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-650 transition cursor-pointer"
                                        title="Rename topic"
                                      >
                                        <Edit2 className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => {
                                          if (confirm(`Are you sure you want to delete topic "${t.topic}"? This will also wipe its practice problems.`)) {
                                            deleteSyllabusTopic(selectedCourseForTopics.code, t.topic);
                                            logAdminAction("SYLLABUS_TOPIC_REMOVE", "Administrator", `Removed topic "${t.topic}" from ${selectedCourseForTopics.code}.`);
                                            toast.success("Syllabus topic deleted.");
                                            setForceUpdate(f => f + 1);
                                          }
                                        }}
                                        className="p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-650 transition cursor-pointer"
                                        title="Delete topic"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              </div>
            ) : (
              /* ========================================================
                 BASE VIEW: COURSES LIST SCHEMAS
                 ======================================================== */
              <>
                {/* Search and filter bar */}
                <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      placeholder="Search courses by code, title, or dept..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full h-10 pl-10 pr-3 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-505 focus:ring-1 focus:ring-indigo-505 bg-white"
                    />
                  </div>

                  <button
                    onClick={() => {
                      setCourseForm({});
                      setEditingCourseCode(null);
                      setIsCourseModalOpen(true);
                    }}
                    className="h-10 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm shrink-0 self-start sm:self-auto"
                  >
                    <Plus className="w-4 h-4" /> Add Course Schema
                  </button>
                </div>

                {/* Courses Table */}
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-450 uppercase font-black tracking-wider text-[10px]">
                          <th className="p-4">Code</th>
                          <th className="p-4">Title</th>
                          <th className="p-4">Credits</th>
                          <th className="p-4">Department</th>
                          <th className="p-4">Description</th>
                          <th className="p-4 text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredCourses.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-slate-400 italic">
                              No course catalog schemas found matching filter.
                            </td>
                          </tr>
                        ) : (
                          filteredCourses.map((c) => (
                            <tr key={c.code} className="hover:bg-slate-50/50">
                              <td className="p-4 font-mono font-bold text-slate-800">
                                <button
                                  onClick={() => setSelectedCourseForTopics(c)}
                                  className="text-indigo-600 hover:text-indigo-800 hover:underline font-bold transition cursor-pointer"
                                >
                                  {c.code}
                                </button>
                              </td>
                              <td className="p-4 font-semibold text-slate-700">
                                <button
                                  onClick={() => setSelectedCourseForTopics(c)}
                                  className="text-slate-850 text-slate-800 hover:text-indigo-600 hover:underline font-bold text-left transition cursor-pointer"
                                >
                                  {c.title}
                                </button>
                              </td>
                              <td className="p-4 text-slate-500">{c.credit} credits</td>
                              <td className="p-4">
                                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md font-bold uppercase text-[9px] border border-indigo-100/30">
                                  {c.department}
                                </span>
                              </td>
                              <td className="p-4 text-slate-450 truncate max-w-xs">{c.description}</td>
                              <td className="p-4 text-center">
                                <div className="flex items-center justify-center gap-2">
                                  <button
                                    onClick={() => {
                                      setCourseForm(c);
                                      setEditingCourseCode(c.code);
                                      setIsCourseModalOpen(true);
                                    }}
                                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition cursor-pointer"
                                    title="Edit course details"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteCourse(c.code)}
                                    className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-500 hover:text-rose-650 transition cursor-pointer"
                                    title="Delete course"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}

        {activeTab === "sections" && (
          <motion.div
            key="sections-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Search and filter bar */}
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
              <div className="flex flex-col sm:flex-row gap-3 flex-1 max-w-2xl">
                <div className="relative flex-1 max-w-md min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    placeholder="Search teaching sections..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-10 pl-10 pr-3 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white"
                  />
                </div>
                <select
                  value={sectionCourseFilter}
                  onChange={(e) => setSectionCourseFilter(e.target.value)}
                  className="h-10 px-3.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white font-medium text-slate-700 cursor-pointer min-w-[160px]"
                >
                  <option value="all">All Courses</option>
                  {courses.map(c => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={() => {
                  setSectionForm({
                    program: "BSCSE",
                    rooms: ["405"],
                    days: ["Sun", "Wed"],
                    times: ["08:30 AM - 09:50 AM", "08:30 AM - 09:50 AM"],
                    credit: 3
                  });
                  setCourseSearchQuery("");
                  setFacultySearchQuery("");
                  setEditingSectionKey(null);
                  setIsSectionModalOpen(true);
                }}
                className="h-10 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm shrink-0 self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" /> Add Teaching Section
              </button>
            </div>

            {/* Sections table */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-450 uppercase font-black tracking-wider text-[10px]">
                      <th className="p-4">Course</th>
                      <th className="p-4">Section</th>
                      <th className="p-4">Assigned Faculty</th>
                      <th className="p-4">Schedule</th>
                      <th className="p-4">Room(s)</th>
                      <th className="p-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredSections.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-slate-400 italic">
                          No active teaching sections found matching filter.
                        </td>
                      </tr>
                    ) : (
                      filteredSections.map((s) => (
                        <tr key={`${s.course_code}-${s.section}`} className="hover:bg-slate-50/50">
                          <td className="p-4">
                            <div>
                              <div className="font-mono font-bold text-slate-800">{s.course_code}</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">{s.title}</div>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="px-2 py-0.5 bg-slate-900 text-white rounded font-black text-[9px] uppercase tracking-wider">
                              Sec {s.section}
                            </span>
                          </td>
                          <td className="p-4">
                            <div>
                              <div className="font-semibold text-slate-700">{s.faculty_name}</div>
                              <div className="font-mono text-[9px] font-black text-rose-600 bg-rose-50 px-1 py-0.25 rounded inline-block mt-0.5">{s.faculty_initial}</div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="space-y-0.5 font-medium text-slate-500">
                              <div>Days: {s.days.join(", ")}</div>
                              <div className="text-[10px] font-semibold text-slate-400 flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" /> {s.times.join(", ")}
                              </div>
                            </div>
                          </td>
                          <td className="p-4 font-mono text-slate-600 font-bold">{s.rooms.join(", ")}</td>
                          <td className="p-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => {
                                  setSectionForm(s);
                                  const cObj = courses.find(c => c.code === s.course_code);
                                  setCourseSearchQuery(cObj ? `${s.course_code} - ${cObj.title}` : s.course_code);
                                  setFacultySearchQuery(`${s.faculty_name} (${s.faculty_initial})`);
                                  setEditingSectionKey({ code: s.course_code, sec: s.section });
                                  setIsSectionModalOpen(true);
                                }}
                                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition cursor-pointer"
                                title="Edit section layout"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteSection(s.course_code, s.section)}
                                className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-500 hover:text-rose-650 transition cursor-pointer"
                                title="Delete section"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "faculty" && (
          <motion.div
            key="users-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Search and filter bar */}
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
              <div className="flex items-center gap-3 flex-1 max-w-xl flex-wrap">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    placeholder="Search users by name, email, initials..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-10 pl-10 pr-3 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white"
                  />
                </div>

                <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50 text-[10px] font-bold uppercase tracking-wider shrink-0">
                  {(["all", "student", "faculty"] as const).map((roleFilter) => (
                    <button
                      key={roleFilter}
                      onClick={() => setUserRoleFilter(roleFilter)}
                      className={`px-3 py-1.5 rounded-md transition cursor-pointer ${
                        userRoleFilter === roleFilter
                          ? "bg-white text-slate-800 shadow-sm border border-slate-200/50"
                          : "text-slate-500 hover:text-slate-700"
                      }`}
                    >
                      {roleFilter === "all" ? "All Users" : roleFilter === "student" ? "Students" : "Faculty"}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => {
                  setUserForm({ role: "faculty", status: "active", department: "CSE" });
                  setEditingUserId(null);
                  setIsUserModalOpen(true);
                }}
                className="h-10 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm shrink-0 self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" /> Add Faculty Account
              </button>
            </div>

            {/* Users table */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-450 uppercase font-black tracking-wider text-[10px]">
                      <th className="p-4">Name</th>
                      <th className="p-4">Email Address</th>
                      <th className="p-4">Initials</th>
                      <th className="p-4">Account Type</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-slate-400 italic">
                          No user accounts matching filters found.
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-slate-50/50">
                          <td className="p-4 font-semibold text-slate-800">{u.name}</td>
                          <td className="p-4 text-slate-550 font-medium">{u.email}</td>
                          <td className="p-4 font-mono text-slate-650 font-bold">{u.initials || "N/A"}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold border uppercase tracking-wider ${
                              u.role === "faculty"
                                ? "bg-rose-50 border-rose-100 text-rose-700"
                                : "bg-emerald-50 border-emerald-100 text-emerald-700"
                            }`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="p-4">
                            <span className={`inline-flex items-center gap-1 text-[10px] font-semibold ${
                              u.status === "active" ? "text-emerald-600" : "text-rose-600"
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                u.status === "active" ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
                              }`} />
                              {u.status === "active" ? "Active" : "Suspended"}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => handleToggleUserStatus(u)}
                                className={`p-1.5 rounded-lg border transition cursor-pointer ${
                                  u.status === "active"
                                    ? "bg-rose-50 border-rose-100 text-rose-700 hover:bg-rose-100"
                                    : "bg-emerald-50 border-emerald-100 text-emerald-700 hover:bg-emerald-100"
                                }`}
                                title={u.status === "active" ? "Suspend user login access" : "Re-activate login access"}
                              >
                                {u.status === "active" ? <UserMinus className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                onClick={() => {
                                  setUserForm(u);
                                  setEditingUserId(u.id);
                                  setIsUserModalOpen(true);
                                }}
                                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition cursor-pointer"
                                title="Edit profile details"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteUser(u.id)}
                                className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-500 hover:text-rose-650 transition cursor-pointer"
                                title="Delete profile"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "system" && (
          <motion.div
            key="moderation-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6 animate-in fade-in"
          >
            {/* Global system announcements broadcasting */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Announcement Composer */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Megaphone className="w-4.5 h-4.5 text-rose-500" />
                  <h3 className="text-sm font-bold text-slate-800">Global Announcements Console</h3>
                </div>

                <form onSubmit={handleSaveAnnouncement} className="space-y-3.5">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Announcement Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Server Maintenance, Advising Dates..."
                      value={annForm.title || ""}
                      onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
                      className="w-full h-10 px-3 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Message Content</label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Describe the announcements details..."
                      value={annForm.content || ""}
                      onChange={(e) => setAnnForm({ ...annForm, content: e.target.value })}
                      className="w-full p-3 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500 resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Target Audience</label>
                      <select
                        value={annForm.targetAudience || "all"}
                        onChange={(e) => setAnnForm({ ...annForm, targetAudience: e.target.value as any })}
                        className="w-full h-10 px-3 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white"
                      >
                        <option value="all">All Users</option>
                        <option value="student">Students Only</option>
                        <option value="faculty">Faculty Only</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Schedule Broadcast</label>
                      <div className="flex flex-col gap-1.5 mt-1">
                        <label className="flex items-center gap-2 text-xs font-bold text-slate-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={!!annForm.scheduledFor}
                            onChange={(e) => {
                              if (e.target.checked) {
                                const inOneHour = new Date(Date.now() + 60 * 60 * 1000);
                                inOneHour.setMinutes(inOneHour.getMinutes() - inOneHour.getTimezoneOffset());
                                setAnnForm({ ...annForm, scheduledFor: inOneHour.toISOString().slice(0, 16) });
                              } else {
                                setAnnForm({ ...annForm, scheduledFor: undefined });
                              }
                            }}
                            className="rounded text-rose border-slate-300 focus:ring-rose"
                          />
                          Schedule for later
                        </label>
                        
                        {annForm.scheduledFor && (
                          <input
                            type="datetime-local"
                            value={annForm.scheduledFor}
                            onChange={(e) => setAnnForm({ ...annForm, scheduledFor: e.target.value })}
                            className="w-full h-8 px-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-indigo-500 font-semibold bg-white"
                          />
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-655 text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={annForm.active !== false}
                        onChange={(e) => setAnnForm({ ...annForm, active: e.target.checked })}
                        className="rounded text-rose border-slate-300 focus:ring-rose"
                      />
                      Broadcast Active immediately
                    </label>

                    <button
                      type="submit"
                      className="h-9 px-4.5 bg-rose hover:bg-rose/90 text-white text-xs font-bold rounded-full transition flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {editingAnnId ? "Update Broadcast" : "Publish Broadcast"}
                    </button>
                  </div>
                </form>
              </div>

              {/* List of active global announcements */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 overflow-y-auto max-h-[420px]">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Broadcast Feed</h3>
                
                <div className="space-y-3">
                  {globalAnnouncements.length === 0 ? (
                    <p className="text-xs text-slate-400 italic text-center py-10 border border-dashed border-slate-200 rounded-xl">
                      No active global announcements published.
                    </p>
                  ) : (
                    globalAnnouncements.map((ann) => (
                      <div key={ann.id} className="p-4 rounded-xl border border-slate-100 bg-[#fafaf8] space-y-2 relative group">
                        <div className="flex justify-between items-start">
                          <div className="flex flex-wrap gap-1 items-center">
                            <span className={`px-1.5 py-0.25 rounded text-[8px] font-black uppercase tracking-wider ${
                              ann.active ? "bg-emerald-50 text-emerald-650 border border-emerald-100" : "bg-slate-100 text-slate-400"
                            }`}>
                              {ann.active ? "Active" : "Draft"}
                            </span>
                            <span className={`px-1.5 py-0.25 rounded text-[8px] font-black uppercase tracking-wider ${
                              ann.targetAudience === "student" ? "bg-indigo-50 text-indigo-700 border border-indigo-100" :
                              ann.targetAudience === "faculty" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                              "bg-slate-50 text-slate-600 border border-slate-100"
                            }`}>
                              Target: {ann.targetAudience === "student" ? "Students Only" :
                                       ann.targetAudience === "faculty" ? "Faculty Only" : "All Users"}
                            </span>
                            {ann.scheduledFor && (
                              <span className={`px-1.5 py-0.25 rounded text-[8px] font-black uppercase tracking-wider ${
                                new Date(ann.scheduledFor) > new Date() ? "bg-rose-50 text-rose-700 border border-rose-100" : "bg-slate-50 text-slate-500"
                              }`}>
                                {new Date(ann.scheduledFor) > new Date() ? "Scheduled" : "Released"}: {new Date(ann.scheduledFor).toLocaleString([], {month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"})}
                              </span>
                            )}
                          </div>
                          
                          <div className="flex gap-1">
                            <button
                              onClick={() => {
                                setAnnForm(ann);
                                setEditingAnnId(ann.id);
                                setIsAnnModalOpen(true);
                              }}
                              className="p-1 rounded text-slate-400 hover:text-slate-650 hover:bg-slate-250/20 cursor-pointer"
                              title="Edit announce details"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleToggleAnnActive(ann)}
                              className="p-1 rounded text-slate-400 hover:text-indigo-600 hover:bg-slate-250/20 cursor-pointer"
                              title={ann.active ? "Deactivate banner" : "Activate banner"}
                            >
                              <Check className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleDeleteAnn(ann.id)}
                              className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-slate-250/20 cursor-pointer"
                              title="Delete broadcast"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        <h4 className="text-xs font-bold text-slate-800 leading-tight">{ann.title}</h4>
                        <p className="text-[10px] text-slate-500 leading-relaxed font-medium">{ann.content}</p>
                        <div className="text-[8px] text-slate-400 pt-1 flex justify-between font-mono">
                          <span>Posted: {new Date(ann.createdAt).toLocaleDateString()}</span>
                          <span>Author: {ann.authorName}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

            {/* Trimester Operations */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 mt-6">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <RefreshCw className="w-4.5 h-4.5 text-indigo-500" />
                <h3 className="text-sm font-bold text-slate-800">Trimester System Operations</h3>
              </div>

              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-indigo-50/50 p-4 rounded-xl border border-indigo-100/30">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-indigo-950">Initialize Trimester Transition</h4>
                  <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                    Advancing the trimester updates student profile registration and dispatches a push notification to all students asking them to update their routines.
                  </p>
                </div>
                
                <button
                  type="button"
                  onClick={() => {
                    let currentTrimester = "Spring 2026";
                    try {
                      const storedProfile = localStorage.getItem("academic_compass_profile");
                      if (storedProfile) {
                        const parsed = JSON.parse(storedProfile);
                        currentTrimester = parsed.trimester || "Spring 2026";
                      }
                    } catch (e) {}

                    let nextTrimester = "Summer 2026";
                    if (currentTrimester.includes("Spring")) {
                      nextTrimester = currentTrimester.replace("Spring", "Summer");
                    } else if (currentTrimester.includes("Summer")) {
                      nextTrimester = currentTrimester.replace("Summer", "Fall");
                    } else if (currentTrimester.includes("Fall")) {
                      const year = parseInt(currentTrimester.match(/\d+/)?.[0] || "2026") + 1;
                      nextTrimester = `Spring ${year}`;
                    }

                    try {
                      const storedProfile = localStorage.getItem("academic_compass_profile");
                      if (storedProfile) {
                        const parsed = JSON.parse(storedProfile);
                        parsed.trimester = nextTrimester;
                        localStorage.setItem("academic_compass_profile", JSON.stringify(parsed));
                      }
                    } catch (e) {}

                    try {
                      const storedNotifs = localStorage.getItem("academic_compass_notifications");
                      const notifs = storedNotifs ? JSON.parse(storedNotifs) : [];
                      
                      const trimesterNotif = {
                        id: `trimester-notif-${Date.now()}`,
                        title: `Welcome to ${nextTrimester}!`,
                        description: `The new trimester has officially started! Please make sure to update your class routines under the Courses page.`,
                        time: "Just now",
                        date: "Today",
                        category: "system",
                        read: false,
                        link: "/courses"
                      };
                      
                      notifs.unshift(trimesterNotif);
                      localStorage.setItem("academic_compass_notifications", JSON.stringify(notifs));
                    } catch (e) {}

                    logAdminAction("TRIMESTER_TRANSITION", "Administrator", `Trimester transitioned from ${currentTrimester} to ${nextTrimester}. Routine notifications pushed.`);
                    toast.success(`Trimester successfully transitioned to ${nextTrimester}! Notification pushed to students.`);
                    setForceUpdate(f => f + 1);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition shrink-0 cursor-pointer shadow-sm flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Transition Trimester
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "moderation" && (
          <motion.div
            key="moderation-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Sub-tabs selection */}
            <div className="flex items-center gap-1.5 bg-slate-150/60 bg-slate-100 p-1 rounded-full border border-slate-200/50 w-fit">
              {[
                { id: "blogs", label: "Blog Posts" },
                { id: "comments", label: "Comments" },
                { id: "doubts", label: "Forum Doubts" }
              ].map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => setModSubTab(sub.id as any)}
                  className={`text-[11px] font-bold uppercase tracking-wider py-1.5 px-4 rounded-full transition-all cursor-pointer ${
                    modSubTab === sub.id
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            {/* Search filter for moderation items */}
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder={`Search ${modSubTab}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-10 pr-3 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500 bg-white"
              />
            </div>

            {/* Sub-tab Views */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4">
              {modSubTab === "blogs" && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-450 uppercase font-black tracking-wider text-[10px]">
                        <th className="p-4">Title</th>
                        <th className="p-4">Author</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Description</th>
                        <th className="p-4">Course</th>
                        <th className="p-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(() => {
                        const reportedBlogs = allBlogs
                          .filter(b => b.reported)
                          .filter(b => b.title.toLowerCase().includes(searchQuery.toLowerCase()) || b.author.name.toLowerCase().includes(searchQuery.toLowerCase()));
                        
                        if (reportedBlogs.length === 0) {
                          return (
                            <tr>
                              <td colSpan={6} className="p-8 text-center text-slate-400 font-medium">
                                No reported blog posts.
                              </td>
                            </tr>
                          );
                        }

                        return reportedBlogs.map((b) => (
                          <tr key={b.id} className="hover:bg-slate-50/50">
                            <td className="p-4">
                              <Link
                                to="/blogs/$courseCode/$postId"
                                params={{ courseCode: encodeCourseCode(b.courseCode), postId: b.id }}
                                className="group block cursor-pointer"
                              >
                                <span className="font-bold text-slate-800 text-sm leading-snug group-hover:text-indigo-650 group-hover:underline transition">{b.title}</span>
                                <p className="text-[10px] text-slate-400 truncate max-w-sm mt-0.5">{b.excerpt}</p>
                              </Link>
                            </td>
                            <td className="p-4 font-semibold text-slate-700">
                              {b.author.name} <span className="text-[10px] text-slate-400 uppercase font-black">({b.author.role})</span>
                            </td>
                            <td className="p-4">
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-100/30">
                                {b.reportReason ? (
                                  b.reportReason === "spam" ? "Spam & Advertising" :
                                  b.reportReason === "harassment" ? "Harassment" :
                                  b.reportReason === "inappropriate" ? "Inappropriate Content" :
                                  b.reportReason === "academic_dishonesty" ? "Academic Dishonesty" : "Other"
                                ) : "Uncategorized"}
                              </span>
                            </td>
                            <td className="p-4 text-slate-550 font-medium max-w-xs truncate" title={b.reportDetails || "No details provided"}>
                              {b.reportDetails || <span className="italic text-slate-350">No details provided</span>}
                            </td>
                            <td className="p-4 font-mono font-bold text-slate-650">{b.courseCode}</td>
                            <td className="p-4 text-center">
                              <button
                                onClick={() => {
                                  if (confirm("Delete this blog post and all of its comments?")) {
                                    deleteBlogPost(b.id);
                                    logAdminAction("MODERATE_BLOG_DELETE", "Administrator", `Moderated and deleted blog post: "${b.title}"`);
                                    toast.success("Blog post deleted successfully.");
                                    setForceUpdate(f => f + 1);
                                  }
                                }}
                                className="p-2 rounded-lg hover:bg-rose-50 text-slate-500 hover:text-rose-650 transition cursor-pointer"
                                title="Delete post"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ));
                      })()}
                    </tbody>
                  </table>
                </div>
              )}

              {modSubTab === "comments" && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-450 uppercase font-black tracking-wider text-[10px]">
                        <th className="p-4">Comment</th>
                        <th className="p-4">Author</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Description</th>
                        <th className="p-4">Location</th>
                        <th className="p-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(() => {
                        const reportedComments = allComments
                          .filter(c => c.reported && c.author.name !== "[removed]")
                          .filter(c => c.body.toLowerCase().includes(searchQuery.toLowerCase()) || c.author.name.toLowerCase().includes(searchQuery.toLowerCase()));

                        if (reportedComments.length === 0) {
                          return (
                            <tr>
                              <td colSpan={6} className="p-8 text-center text-slate-400 font-medium">
                                No reported comments.
                              </td>
                            </tr>
                          );
                        }

                        return reportedComments.map((c) => {
                          const parentPost = allBlogs.find(p => p.id === c.postId);
                          const parentDoubt = sectionDoubts.find(d => d.id === c.postId);
                          return (
                            <tr key={c.id} className="hover:bg-slate-50/50">
                              <td className="p-4 max-w-md whitespace-pre-wrap font-semibold text-slate-800 text-sm leading-relaxed">
                                "{c.body}"
                              </td>
                              <td className="p-4 font-semibold text-slate-700">
                                {c.author.name} <span className="text-[10px] text-slate-400 uppercase font-black">({c.author.role})</span>
                              </td>
                              <td className="p-4">
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-100/30">
                                  {c.reportReason ? (
                                    c.reportReason === "spam" ? "Spam & Advertising" :
                                    c.reportReason === "harassment" ? "Harassment" :
                                    c.reportReason === "inappropriate" ? "Inappropriate Content" :
                                    c.reportReason === "academic_dishonesty" ? "Academic Dishonesty" : "Other"
                                  ) : "Uncategorized"}
                                </span>
                              </td>
                              <td className="p-4 text-slate-550 font-medium max-w-xs truncate" title={c.reportDetails || "No details provided"}>
                                {c.reportDetails || <span className="italic text-slate-350">No details provided</span>}
                              </td>
                              <td className="p-4 text-slate-500 font-medium max-w-[150px] truncate" title={parentPost?.title || parentDoubt?.question || "Unknown Post"}>
                                {parentPost?.title || parentDoubt?.question || "Unknown Post"}
                              </td>
                              <td className="p-4 text-center">
                                <button
                                  onClick={() => {
                                    if (confirm("Delete this comment?")) {
                                      deleteComment(c.id);
                                      logAdminAction("MODERATE_COMMENT_DELETE", "Administrator", `Deleted comment by ${c.author.name} on post "${parentPost?.title || parentDoubt?.question || "Unknown Post"}"`);
                                      toast.success("Comment deleted.");
                                      setForceUpdate(f => f + 1);
                                    }
                                  }}
                                  className="p-2 rounded-lg hover:bg-rose-50 text-slate-500 hover:text-rose-650 transition cursor-pointer"
                                  title="Delete comment"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          );
                        });
                      })()}
                    </tbody>
                  </table>
                </div>
              )}

              {modSubTab === "doubts" && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-450 uppercase font-black tracking-wider text-[10px]">
                        <th className="p-4">Question</th>
                        <th className="p-4">Author</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Description</th>
                        <th className="p-4">Course/Sec</th>
                        <th className="p-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(() => {
                        const reportedDoubts = sectionDoubts
                          .filter(d => d.reported)
                          .filter(d => d.question.toLowerCase().includes(searchQuery.toLowerCase()) || d.description.toLowerCase().includes(searchQuery.toLowerCase()));

                        if (reportedDoubts.length === 0) {
                          return (
                            <tr>
                              <td colSpan={6} className="p-8 text-center text-slate-400 font-medium">
                                No reported doubts.
                              </td>
                            </tr>
                          );
                        }

                        return reportedDoubts.map((d) => {
                          const isExpanded = expandedDoubtId === d.id;
                          return (
                            <tr key={d.id} className="hover:bg-slate-50/50">
                              <td className="p-4 max-w-sm">
                                <button
                                  type="button"
                                  onClick={() => setExpandedDoubtId(isExpanded ? null : d.id)}
                                  className="text-left block group focus:outline-none w-full"
                                >
                                  <span className="font-bold text-slate-800 leading-snug group-hover:text-indigo-650 group-hover:underline transition flex items-center gap-1.5">
                                    {d.question}
                                    <span className="text-[10px] text-indigo-500 font-medium whitespace-nowrap">
                                      {isExpanded ? "(collapse)" : "(expand)"}
                                    </span>
                                  </span>
                                  {isExpanded ? (
                                    <p className="text-xs text-slate-600 mt-2 whitespace-pre-wrap bg-slate-50 p-2.5 rounded-lg border border-slate-100/80 leading-relaxed font-medium">
                                      {d.description}
                                    </p>
                                  ) : (
                                    <p className="text-[10px] text-slate-400 truncate max-w-sm mt-0.5 font-medium">
                                      {d.description}
                                    </p>
                                  )}
                                </button>
                              </td>
                              <td className="p-4 font-semibold text-slate-700">
                                {d.author.name} <span className="text-[10px] text-slate-400 uppercase font-black">({d.author.role})</span>
                              </td>
                              <td className="p-4">
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-100/30">
                                  {d.reportReason ? (
                                    d.reportReason === "spam" ? "Spam & Advertising" :
                                    d.reportReason === "harassment" ? "Harassment" :
                                    d.reportReason === "inappropriate" ? "Inappropriate Content" :
                                    d.reportReason === "academic_dishonesty" ? "Academic Dishonesty" : "Other"
                                  ) : "Uncategorized"}
                                </span>
                              </td>
                              <td className="p-4 text-slate-550 font-medium max-w-xs truncate" title={d.reportDetails || "No details provided"}>
                                {d.reportDetails || <span className="italic text-slate-350">No details provided</span>}
                              </td>
                              <td className="p-4 font-mono font-bold text-slate-650">
                                {d.courseCode} · Sec {d.section}
                              </td>
                              <td className="p-4 text-center">
                                <button
                                  onClick={() => {
                                    if (confirm("Delete this doubt forum thread and all of its responses?")) {
                                      deleteDoubt(d.id);
                                      logAdminAction("MODERATE_FORUM_DOUBT_DELETE", "Administrator", `Moderated and deleted doubt topic: "${d.question}"`);
                                      toast.success("Doubt thread deleted.");
                                      setForceUpdate(f => f + 1);
                                    }
                                  }}
                                  className="p-2 rounded-lg hover:bg-rose-50 text-slate-500 hover:text-rose-650 transition cursor-pointer"
                                  title="Delete doubt thread"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          );
                        });
                      })()}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        )}
        {activeTab === "management" && (
          <motion.div
            key="management-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Sub-tab view panels */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newBlogTitle.trim() || !newBlogBody.trim()) return;
                  
                  publishBlogPost({
                    courseCode: newBlogCourse || "General",
                    title: newBlogTitle.trim(),
                    body: newBlogBody.trim(),
                    tags: newBlogTags.split(",").map(t => t.trim()).filter(Boolean),
                    author: { name: "System Administrator", initials: "SA", role: "admin" },
                    isAdminCurated: newBlogCurated
                  });

                  logAdminAction("PUBLISH_BLOG", "Administrator", `Published blog post: "${newBlogTitle.trim()}"`);
                  toast.success("Blog post published successfully!");
                  
                  // Reset Form
                  setNewBlogTitle("");
                  setNewBlogBody("");
                  setNewBlogCourse("");
                  setNewBlogTags("");
                  setNewBlogCurated(false);
                  setForceUpdate(f => f + 1);
                }}
                className="space-y-4 max-w-2xl"
              >
                <h3 className="text-sm font-bold text-slate-800 border-b pb-2">Publish Global Blog Post</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Associated Course</label>
                    <select
                      value={newBlogCourse}
                      onChange={(e) => setNewBlogCourse(e.target.value)}
                      className="w-full h-10 px-3 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
                    >
                      <option value="">General (No Course)</option>
                      {courses.map(c => (
                        <option key={c.code} value={c.code}>{c.code} - {c.title}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tags (Comma-separated)</label>
                    <input
                      type="text"
                      placeholder="e.g. java, recursion, announcement"
                      value={newBlogTags}
                      onChange={(e) => setNewBlogTags(e.target.value)}
                      className="w-full h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Post Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Master Class: Polymorphism vs Interfaces"
                    value={newBlogTitle}
                    onChange={(e) => setNewBlogTitle(e.target.value)}
                    className="w-full h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Article Body Content *</label>
                  <textarea
                    required
                    rows={8}
                    placeholder="Write the article or resource body here..."
                    value={newBlogBody}
                    onChange={(e) => setNewBlogBody(e.target.value)}
                    className="w-full p-3.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none resize-none"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-655 text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newBlogCurated}
                      onChange={(e) => setNewBlogCurated(e.target.checked)}
                      className="rounded text-indigo-650 text-indigo-600 border-slate-300 focus:ring-indigo"
                    />
                    Feature / Pin as Admin Curated content
                  </label>

                  <button
                    type="submit"
                    className="h-10 px-6 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" /> Publish Post
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- DRAWERS / POPUP FORM MODALS --- */}

      {/* Course Modal */}
      {isCourseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-2xl space-y-4"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-800">
                {editingCourseCode ? `Modify Course: ${editingCourseCode}` : "Create New Course Schema"}
              </h3>
              <button
                onClick={() => setIsCourseModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-650 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveCourse} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Course Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CSE 4847"
                  disabled={editingCourseCode !== null}
                  value={courseForm.code || ""}
                  onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value.toUpperCase() })}
                  className="w-full h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500 disabled:bg-slate-50"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Course Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Web Engineering"
                  value={courseForm.title || ""}
                  onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                  className="w-full h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Credit Hours</label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={4}
                    value={courseForm.credit || ""}
                    onChange={(e) => setCourseForm({ ...courseForm, credit: parseInt(e.target.value) || 3 })}
                    className="w-full h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Department</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CSE"
                    value={courseForm.department || "CSE"}
                    onChange={(e) => setCourseForm({ ...courseForm, department: e.target.value.toUpperCase() })}
                    className="w-full h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Catalog Description</label>
                <textarea
                  rows={3}
                  placeholder="Describe the syllabus contents..."
                  value={courseForm.description || ""}
                  onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                  className="w-full p-3.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCourseModalOpen(false)}
                  className="h-9 px-4.5 rounded-full border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 px-5 bg-slate-900 text-white text-xs font-bold rounded-full hover:bg-slate-800 transition cursor-pointer"
                >
                  Save Course
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Section Modal */}
      {isSectionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-2xl space-y-4"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-800">
                {editingSectionKey ? `Modify Section: ${editingSectionKey.code} (Sec ${editingSectionKey.sec})` : "Create Teaching Section"}
              </h3>
              <button
                onClick={() => setIsSectionModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-650 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSection} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Course Code</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search Course..."
                      disabled={editingSectionKey !== null}
                      value={isCourseDropdownOpen ? courseSearchQuery : (sectionForm.course_code ? `${sectionForm.course_code} - ${courses.find(c => c.code === sectionForm.course_code)?.title || ""}` : "")}
                      onChange={(e) => {
                        setCourseSearchQuery(e.target.value);
                        setIsCourseDropdownOpen(true);
                      }}
                      onFocus={() => {
                        if (editingSectionKey === null) {
                          setCourseSearchQuery("");
                          setIsCourseDropdownOpen(true);
                        }
                      }}
                      required
                      className="w-full h-10 px-3 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white disabled:bg-slate-50 cursor-pointer"
                    />
                    {isCourseDropdownOpen && editingSectionKey === null && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setIsCourseDropdownOpen(false)} />
                        <div className="absolute z-50 left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-lg scrollbar-thin">
                          {courses.filter(c => 
                            c.code.toLowerCase().includes(courseSearchQuery.toLowerCase()) || 
                            c.title.toLowerCase().includes(courseSearchQuery.toLowerCase())
                          ).length === 0 ? (
                            <div className="p-2.5 text-xs text-slate-450 italic">No courses found</div>
                          ) : (
                            courses.filter(c => 
                              c.code.toLowerCase().includes(courseSearchQuery.toLowerCase()) || 
                              c.title.toLowerCase().includes(courseSearchQuery.toLowerCase())
                            ).map(c => (
                              <button
                                key={c.code}
                                type="button"
                                onClick={() => {
                                  handleCourseSelect(c.code);
                                  setCourseSearchQuery(`${c.code} - ${c.title}`);
                                  setIsCourseDropdownOpen(false);
                                }}
                                className="w-full text-left px-3.5 py-2 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
                              >
                                {c.code} - {c.title}
                              </button>
                            ))
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Section Letter</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. A"
                    maxLength={2}
                    disabled={editingSectionKey !== null}
                    value={sectionForm.section || ""}
                    onChange={(e) => setSectionForm({ ...sectionForm, section: e.target.value.toUpperCase() })}
                    className="w-full h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500 disabled:bg-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Faculty Member</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search Faculty..."
                      value={isFacultyDropdownOpen ? facultySearchQuery : (sectionForm.faculty_name ? `${sectionForm.faculty_name} (${sectionForm.faculty_initial || ""})` : "")}
                      onChange={(e) => {
                        setFacultySearchQuery(e.target.value);
                        setIsFacultyDropdownOpen(true);
                      }}
                      onFocus={() => {
                        setFacultySearchQuery("");
                        setIsFacultyDropdownOpen(true);
                      }}
                      required
                      className="w-full h-10 px-3 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white cursor-pointer"
                    />
                    {isFacultyDropdownOpen && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setIsFacultyDropdownOpen(false)} />
                        <div className="absolute z-50 left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-lg scrollbar-thin">
                          {users.filter(u => u.role === "faculty").filter(u => 
                            u.name.toLowerCase().includes(facultySearchQuery.toLowerCase()) || 
                            (u.initials && u.initials.toLowerCase().includes(facultySearchQuery.toLowerCase()))
                          ).length === 0 ? (
                            <div className="p-2.5 text-xs text-slate-450 italic">No faculty found</div>
                          ) : (
                            users.filter(u => u.role === "faculty").filter(u => 
                              u.name.toLowerCase().includes(facultySearchQuery.toLowerCase()) || 
                              (u.initials && u.initials.toLowerCase().includes(facultySearchQuery.toLowerCase()))
                            ).map(u => (
                              <button
                                key={u.id}
                                type="button"
                                onClick={() => {
                                  setSectionForm({
                                    ...sectionForm,
                                    faculty_name: u.name,
                                    faculty_initial: u.initials || "TBA"
                                  });
                                  setFacultySearchQuery(`${u.name} (${u.initials || "TBA"})`);
                                  setIsFacultyDropdownOpen(false);
                                }}
                                className="w-full text-left px-3.5 py-2 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
                              >
                                {u.name} ({u.initials})
                              </button>
                            ))
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Room</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 405"
                    value={sectionForm.rooms?.[0] || ""}
                    onChange={(e) => setSectionForm({ ...sectionForm, rooms: [e.target.value] })}
                    className="w-full h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Lecture Day</label>
                  <select
                    value={getSelectedDayValue()}
                    onChange={(e) => handleDayChange(e.target.value)}
                    required
                    className="w-full h-10 px-3 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white cursor-pointer"
                  >
                    <option value="">-- Select Day(s) --</option>
                    {isLabCourse() ? (
                      <>
                        <option value="Saturday">Saturday</option>
                        <option value="Sunday">Sunday</option>
                        <option value="Monday">Monday</option>
                        <option value="Tuesday">Tuesday</option>
                        <option value="Wednesday">Wednesday</option>
                        <option value="Friday">Friday</option>
                      </>
                    ) : (
                      <>
                        <option value="Sat - Tues">Sat - Tues</option>
                        <option value="Sun - Wed">Sun - Wed</option>
                      </>
                    )}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Lecture Times</label>
                  <select
                    value={getSelectedTimeValue()}
                    onChange={(e) => handleTimeChange(e.target.value)}
                    required
                    className="w-full h-10 px-3 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white cursor-pointer"
                  >
                    <option value="">-- Select Time Slot --</option>
                    {isLabCourse() ? (
                      <>
                        <option value="08:30 AM - 11:00 AM">08:30 AM - 11:00 AM</option>
                        <option value="11:11 AM - 01:40 PM">11:11 AM - 01:40 PM</option>
                        <option value="02:00 PM - 04:30 PM">02:00 PM - 04:30 PM</option>
                      </>
                    ) : (
                      <>
                        <option value="08:30 AM - 09:50 AM">08:30 AM - 09:50 AM</option>
                        <option value="09:51 AM - 11:10 AM">09:51 AM - 11:10 AM</option>
                        <option value="11:11 AM - 12:30 PM">11:11 AM - 12:30 PM</option>
                        <option value="12:30 PM - 01:50 PM">12:30 PM - 01:50 PM</option>
                        <option value="01:51 PM - 03:10 PM">01:51 PM - 03:10 PM</option>
                        <option value="03:11 PM - 04:30 PM">03:11 PM - 04:30 PM</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSectionModalOpen(false)}
                  className="h-9 px-4.5 rounded-full border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 px-5 bg-slate-900 text-white text-xs font-bold rounded-full hover:bg-slate-800 transition cursor-pointer"
                >
                  Save Section
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* User Modal */}
      {isUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-2xl space-y-4"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-800">
                {editingUserId ? "Modify User Profile" : "Create Faculty Credential"}
              </h3>
              <button
                onClick={() => setIsUserModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-650 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={userForm.name || ""}
                  onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                  className="w-full h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. john.doe@university.edu"
                  value={userForm.email || ""}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  className="w-full h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Account Role</label>
                  <div className="w-full h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-semibold bg-slate-50 flex items-center text-slate-500 select-none">
                    {userForm.role === "faculty" ? "Faculty Member" : "Student"}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Department</label>
                  <input
                    type="text"
                    required
                    value={userForm.department || "CSE"}
                    onChange={(e) => setUserForm({ ...userForm, department: e.target.value.toUpperCase() })}
                    className="w-full h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {userForm.role === "faculty" && (
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Faculty Initials</label>
                  <input
                    type="text"
                    required={userForm.role === "faculty"}
                    placeholder="e.g. JD"
                    maxLength={5}
                    value={userForm.initials || ""}
                    onChange={(e) => setUserForm({ ...userForm, initials: e.target.value.toUpperCase() })}
                    className="w-full h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsUserModalOpen(false)}
                  className="h-9 px-4.5 rounded-full border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 px-5 bg-slate-900 text-white text-xs font-bold rounded-full hover:bg-slate-800 transition cursor-pointer"
                >
                  Save Account
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
