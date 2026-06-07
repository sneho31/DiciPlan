import { CATALOGUE, type CatalogueCourse } from "./mockCatalogue";
import { ROUTINE_DATA, type CourseOffering } from "./mockRoutine";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  initials?: string;
  role: "student" | "faculty";
  status: "active" | "suspended";
  department: string;
}

export interface GlobalAnnouncement {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  active: boolean;
  authorName: string;
  scheduledFor?: string;
  targetAudience?: "all" | "student" | "faculty";
}

export interface AuditLog {
  id: string;
  action: string;
  timestamp: string;
  user: string;
  details?: string;
}

// Key names
const KEY_COURSES = "disciplan:admin:courses";
const KEY_SECTIONS = "disciplan:admin:sections";
const KEY_USERS = "disciplan:admin:users";
const KEY_ANNOUNCEMENTS = "disciplan:admin:global-announcements";
const KEY_AUDIT_LOGS = "disciplan:admin:audit-logs";

// Initial seeds
const INITIAL_USERS: AdminUser[] = [
  { id: "usr-1", name: "Aria Khan", email: "aria.khan@university.edu", role: "student", status: "active", department: "CSE" },
  { id: "usr-2", name: "Arif Khan", email: "arif.khan@example.com", role: "student", status: "active", department: "CSE" },
  { id: "usr-3", name: "Md. Tanvir Raihan", email: "tanvir.raihan@university.edu", initials: "MTR", role: "faculty", status: "active", department: "CSE" },
  { id: "usr-4", name: "Khushnur Binte Jahangir", email: "khushnur@university.edu", initials: "KBJ", role: "faculty", status: "active", department: "CSE" },
  { id: "usr-5", name: "Shoib Ahmed Shourav", email: "shoib@university.edu", initials: "SAhSh", role: "faculty", status: "active", department: "CSE" },
  { id: "usr-6", name: "Farhan Anan Himu", email: "farhan@university.edu", initials: "FAH", role: "faculty", status: "active", department: "CSE" },
];

const INITIAL_ANNOUNCEMENTS: GlobalAnnouncement[] = [
  {
    id: "gann-1",
    title: "Trimester Course Registration Spring 2026",
    content: "Welcome to the Spring 2026 trimester! The course advisement and registration portal will close on June 10th. Please make sure to clear any advising holds.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), // 2 days ago
    active: true,
    authorName: "System Administrator"
  }
];

const INITIAL_LOGS: AuditLog[] = [
  { id: "log-1", action: "SYSTEM_INITIALIZE", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(), user: "System", details: "DisciPlan database systems initialized." },
  { id: "log-2", action: "SEED_DATASETS", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(), user: "System", details: "Seeded SPL, OOP, and DBMS course catalogs." }
];

// Helper to safely get from localStorage
function getStoredData<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch (e) {
    console.error(`Error parsing localStorage key: ${key}`, e);
    return defaultValue;
  }
}

// Helper to save to localStorage
function saveStoredData<T>(key: string, data: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error(`Error saving localStorage key: ${key}`, e);
  }
}

// Audit logger helper
export function logAdminAction(action: string, user: string, details?: string) {
  const logs = getStoredData<AuditLog[]>(KEY_AUDIT_LOGS, INITIAL_LOGS);
  const newLog: AuditLog = {
    id: `log-${Date.now()}`,
    action,
    timestamp: new Date().toISOString(),
    user,
    details
  };
  saveStoredData(KEY_AUDIT_LOGS, [newLog, ...logs].slice(0, 100)); // Keep last 100 logs
}

// Clear system cache & restore factory defaults
export function resetAdminDatabase() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY_COURSES);
  localStorage.removeItem(KEY_SECTIONS);
  localStorage.removeItem(KEY_USERS);
  localStorage.removeItem(KEY_ANNOUNCEMENTS);
  localStorage.removeItem(KEY_AUDIT_LOGS);
  logAdminAction("DATABASE_RESET", "Administrator", "System database restored to default factory settings.");
}

// --- COURSES CRUD ---
export function getAdminCourses(): CatalogueCourse[] {
  return getStoredData<CatalogueCourse[]>(KEY_COURSES, CATALOGUE);
}

export function saveAdminCourse(course: CatalogueCourse, adminUser: string = "Administrator"): void {
  const courses = getAdminCourses();
  const idx = courses.findIndex(c => c.code.toLowerCase().trim() === course.code.toLowerCase().trim());
  if (idx !== -1) {
    courses[idx] = course;
    logAdminAction("COURSE_UPDATE", adminUser, `Updated course details for ${course.code} (${course.title}).`);
  } else {
    courses.push(course);
    logAdminAction("COURSE_CREATE", adminUser, `Created new course catalog: ${course.code} (${course.title}).`);
  }
  saveStoredData(KEY_COURSES, courses);
}

export function deleteAdminCourse(courseCode: string, adminUser: string = "Administrator"): void {
  const courses = getAdminCourses();
  const updated = courses.filter(c => c.code.toLowerCase().trim() !== courseCode.toLowerCase().trim());
  saveStoredData(KEY_COURSES, updated);
  logAdminAction("COURSE_DELETE", adminUser, `Deleted course ${courseCode} from catalog.`);
}

// --- SECTIONS CRUD ---
export function getAdminSections(): CourseOffering[] {
  return getStoredData<CourseOffering[]>(KEY_SECTIONS, ROUTINE_DATA);
}

export function saveAdminSection(section: CourseOffering, adminUser: string = "Administrator"): void {
  const sections = getAdminSections();
  const idx = sections.findIndex(
    s => s.course_code.toLowerCase().trim() === section.course_code.toLowerCase().trim() && 
         s.section.toLowerCase().trim() === section.section.toLowerCase().trim()
  );
  if (idx !== -1) {
    sections[idx] = section;
    logAdminAction("SECTION_UPDATE", adminUser, `Updated section ${section.course_code}::${section.section} schedule & faculty.`);
  } else {
    sections.push(section);
    logAdminAction("SECTION_CREATE", adminUser, `Created new teaching section ${section.course_code}::${section.section}.`);
  }
  saveStoredData(KEY_SECTIONS, sections);
}

export function deleteAdminSection(courseCode: string, sectionCode: string, adminUser: string = "Administrator"): void {
  const sections = getAdminSections();
  const updated = sections.filter(
    s => !(s.course_code.toLowerCase().trim() === courseCode.toLowerCase().trim() && 
           s.section.toLowerCase().trim() === sectionCode.toLowerCase().trim())
  );
  saveStoredData(KEY_SECTIONS, updated);
  logAdminAction("SECTION_DELETE", adminUser, `Deleted section ${courseCode}::${sectionCode}.`);
}

// --- USERS CRUD ---
export function getAdminUsers(): AdminUser[] {
  return getStoredData<AdminUser[]>(KEY_USERS, INITIAL_USERS);
}

export function saveAdminUser(user: AdminUser, adminUser: string = "Administrator"): void {
  const users = getAdminUsers();
  const idx = users.findIndex(u => u.id === user.id);
  if (idx !== -1) {
    const old = users[idx];
    users[idx] = user;
    logAdminAction("USER_UPDATE", adminUser, `Updated ${user.role} profile: ${user.name} (${user.email}). Status: ${user.status}.`);
  } else {
    users.push(user);
    logAdminAction("USER_CREATE", adminUser, `Added new user: ${user.name} (${user.email}) as a ${user.role}.`);
  }
  saveStoredData(KEY_USERS, users);
}

export function deleteAdminUser(id: string, adminUser: string = "Administrator"): void {
  const users = getAdminUsers();
  const target = users.find(u => u.id === id);
  const updated = users.filter(u => u.id !== id);
  saveStoredData(KEY_USERS, updated);
  if (target) {
    logAdminAction("USER_DELETE", adminUser, `Deleted user profile: ${target.name} (${target.email}).`);
  }
}

// --- GLOBAL ANNOUNCEMENTS CRUD ---
export function getGlobalAnnouncements(): GlobalAnnouncement[] {
  return getStoredData<GlobalAnnouncement[]>(KEY_ANNOUNCEMENTS, INITIAL_ANNOUNCEMENTS);
}

export function saveGlobalAnnouncement(announcement: GlobalAnnouncement, adminUser: string = "Administrator"): void {
  const anns = getGlobalAnnouncements();
  const idx = anns.findIndex(a => a.id === announcement.id);
  if (idx !== -1) {
    anns[idx] = announcement;
    logAdminAction("ANNOUNCEMENT_UPDATE", adminUser, `Updated global announcement: "${announcement.title}".`);
  } else {
    anns.push(announcement);
    logAdminAction("ANNOUNCEMENT_CREATE", adminUser, `Broadcasted global announcement: "${announcement.title}".`);
  }
  saveStoredData(KEY_ANNOUNCEMENTS, anns);
}

export function deleteGlobalAnnouncement(id: string, adminUser: string = "Administrator"): void {
  const anns = getGlobalAnnouncements();
  const target = anns.find(a => a.id === id);
  const updated = anns.filter(a => a.id !== id);
  saveStoredData(KEY_ANNOUNCEMENTS, updated);
  if (target) {
    logAdminAction("ANNOUNCEMENT_DELETE", adminUser, `Deleted global announcement: "${target.title}".`);
  }
}

// --- AUDIT LOGS ---
export function getAdminAuditLogs(): AuditLog[] {
  return getStoredData<AuditLog[]>(KEY_AUDIT_LOGS, INITIAL_LOGS);
}

export function clearAdminAuditLogs(adminUser: string = "Administrator"): void {
  saveStoredData(KEY_AUDIT_LOGS, []);
  logAdminAction("LOGS_CLEAR", adminUser, "Audit log terminal cleared.");
}
