import { comments } from "@/data/mockBlog";

export interface SectionUser {
  name: string;
  role: "student" | "faculty";
  initials: string;
}

export interface AnnouncementComment {
  id: string;
  announcementId: string;
  content: string;
  author: SectionUser;
  createdAt: Date;
}

export interface SectionAnnouncement {
  id: string;
  courseCode: string;
  section: string;
  title: string;
  content: string;
  author: SectionUser;
  createdAt: Date;
  comments: AnnouncementComment[];
  pinned?: boolean;
  images?: string[];
}

export interface DoubtAnswer {
  id: string;
  doubtId: string;
  content: string;
  author: SectionUser;
  isVerified: boolean;
  createdAt: Date;
  reported?: boolean;
  reportReason?: string;
  reportDetails?: string;
}

export interface SectionDoubt {
  id: string;
  courseCode: string;
  section: string;
  question: string;
  description: string;
  author: SectionUser;
  createdAt: Date;
  answers: DoubtAnswer[];
  images?: string[];
  reported?: boolean;
  reportReason?: string;
  reportDetails?: string;
}

export interface ChatMessage {
  id: string;
  courseCode: string;
  section: string;
  content: string;
  author: SectionUser;
  createdAt: Date;
}

// In-memory mock database
export const announcementsDb: SectionAnnouncement[] = [
  {
    id: "ann-1",
    courseCode: "CSE 1115",
    section: "A",
    title: "Midterm Syllabus & Schedule",
    content: "The Mid Trimester Exam for Object Oriented Programming (Section A) is scheduled for June 20th. The syllabus covers Weeks 1 to 6 (OOP Basics, Classes, Constructors, Inheritance, and Polymorphism). Please prepare accordingly.",
    author: { name: "Md. Tanvir Raihan", role: "faculty", initials: "MTR" },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3), // 3 days ago
    comments: [],
    pinned: true,
    images: []
  },
  {
    id: "ann-2",
    courseCode: "CSE 1115",
    section: "A",
    title: "Assignment 1 Deadline Extended",
    content: "I have extended the deadline for OOP Assignment 1 by two days. The new deadline is this Friday at 11:59 PM. Please submit your Java files as a ZIP package on the LMS.",
    author: { name: "Md. Tanvir Raihan", role: "faculty", initials: "MTR" },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12), // 12 hours ago
    comments: [],
    pinned: false,
    images: []
  }
];

export const doubtsDb: SectionDoubt[] = [
  {
    id: "dbt-1",
    courseCode: "CSE 1115",
    section: "A",
    question: "When to use an interface vs an abstract class?",
    description: "I'm working on the design for Assignment 1. I'm confused about when to use an abstract class and when to use an interface. They both seem to define methods that subclasses implement.",
    author: { name: "Arif Khan", role: "student", initials: "AK" },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4), // 4 days ago
    answers: [],
    images: []
  }
];

const chatDb: ChatMessage[] = [
  {
    id: "chat-1",
    courseCode: "CSE 1115",
    section: "A",
    content: "Hey section members! Did anyone complete the lab tasks for this week?",
    author: { name: "Arif Khan", role: "student", initials: "AK" },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5), // 5 hours ago
  },
  {
    id: "chat-2",
    courseCode: "CSE 1115",
    section: "A",
    content: "Yeah, finished it yesterday. The abstract factory pattern took some time to get right.",
    author: { name: "Sadia Rahman", role: "student", initials: "SR" },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4.5),
  },
  {
    id: "chat-3",
    courseCode: "CSE 1115",
    section: "A",
    content: "Please ensure you upload your lab code to your private GitHub repos as discussed in class.",
    author: { name: "Md. Tanvir Raihan", role: "faculty", initials: "MTR" },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4),
  },
  {
    id: "chat-4",
    courseCode: "CSE 1115",
    section: "A",
    content: "Understood, sir! I will push it tonight.",
    author: { name: "Arif Khan", role: "student", initials: "AK" },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3.8),
  }
];

// Seed initial comments directly into mockBlog database for nesting
comments.push(
  {
    id: "comm-1",
    postId: "ann-1",
    parentId: null,
    body: "Sir, will abstract classes and interfaces be included in the midterm exam?",
    author: { name: "Arif Khan", initials: "AK", role: "student" },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2.5),
    upvotes: 2,
    downvotes: 0
  },
  {
    id: "comm-2",
    postId: "ann-1",
    parentId: "comm-1",
    body: "Yes, abstract classes and interfaces are covered under the inheritance and design structures of OOP. Please review the lab sheets as well.",
    author: { name: "Md. Tanvir Raihan", initials: "MTR", role: "faculty" },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
    upvotes: 5,
    downvotes: 0
  },
  {
    id: "ans-1",
    postId: "dbt-1",
    parentId: null,
    body: "Use interfaces if you want unrelated classes to implement a behavior. Use abstract classes if you want to share variables/state or common base constructors.",
    author: { name: "Nabil Rahman", initials: "NR", role: "student" },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3.5),
    upvotes: 3,
    downvotes: 0
  },
  {
    id: "ans-2",
    postId: "dbt-1",
    parentId: "ans-1",
    body: "That's exactly correct. To expand: in Java, a class can implement multiple interfaces but extend only one class. So, use an interface to define a contract for what a class can do (e.g. Runnable, Comparable) regardless of where it lies in the inheritance hierarchy. Use an abstract class to model a 'is-a' relationship where child classes share a common identity and code.",
    author: { name: "Md. Tanvir Raihan", initials: "MTR", role: "faculty" },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3),
    upvotes: 8,
    downvotes: 0
  }
);

// Helper methods
export function getAnnouncementsFor(courseCode: string, section: string): SectionAnnouncement[] {
  return announcementsDb.filter(
    (a) => a.courseCode === courseCode && a.section === section
  );
}

export function addAnnouncement(
  courseCode: string,
  section: string,
  title: string,
  content: string,
  author: SectionUser,
  images?: string[]
): SectionAnnouncement {
  const newAnn: SectionAnnouncement = {
    id: `ann-${Date.now()}`,
    courseCode,
    section,
    title,
    content,
    author,
    createdAt: new Date(),
    comments: [],
    pinned: false,
    images: images || [],
  };
  announcementsDb.unshift(newAnn);
  return newAnn;
}

export function deleteAnnouncement(id: string): boolean {
  const index = announcementsDb.findIndex((a) => a.id === id);
  if (index !== -1) {
    announcementsDb.splice(index, 1);
    return true;
  }
  return false;
}

export function togglePinAnnouncement(id: string): boolean {
  const ann = announcementsDb.find((a) => a.id === id);
  if (ann) {
    ann.pinned = !ann.pinned;
    return true;
  }
  return false;
}

export function addAnnouncementComment(
  announcementId: string,
  content: string,
  author: SectionUser
): AnnouncementComment | null {
  const ann = announcementsDb.find((a) => a.id === announcementId);
  if (!ann) return null;

  const newComm: AnnouncementComment = {
    id: `comm-${Date.now()}`,
    announcementId,
    content,
    author,
    createdAt: new Date(),
  };
  ann.comments.push(newComm);
  return newComm;
}

export function getDoubtsFor(courseCode: string, section: string): SectionDoubt[] {
  return doubtsDb.filter(
    (d) => d.courseCode === courseCode && d.section === section
  );
}

export function addDoubt(
  courseCode: string,
  section: string,
  question: string,
  description: string,
  author: SectionUser,
  images?: string[]
): SectionDoubt {
  const newDoubt: SectionDoubt = {
    id: `dbt-${Date.now()}`,
    courseCode,
    section,
    question,
    description,
    author,
    createdAt: new Date(),
    answers: [],
    images: images || [],
  };
  doubtsDb.unshift(newDoubt);
  saveDoubtsToStorage();
  return newDoubt;
}

export function addAnswer(
  doubtId: string,
  content: string,
  author: SectionUser,
  isVerified: boolean = false
): DoubtAnswer | null {
  const doubt = doubtsDb.find((d) => d.id === doubtId);
  if (!doubt) return null;

  const newAns: DoubtAnswer = {
    id: `ans-${Date.now()}`,
    doubtId,
    content,
    author,
    isVerified,
    createdAt: new Date(),
  };
  doubt.answers.push(newAns);
  saveDoubtsToStorage();
  return newAns;
}

export function verifyAnswer(doubtId: string, answerId: string): boolean {
  const doubt = doubtsDb.find((d) => d.id === doubtId);
  if (!doubt) return false;

  const answer = doubt.answers.find((a) => a.id === answerId);
  if (!answer) return false;

  answer.isVerified = true;
  saveDoubtsToStorage();
  return true;
}

export function getChatMessagesFor(courseCode: string, section: string): ChatMessage[] {
  return chatDb.filter(
    (c) => c.courseCode === courseCode && c.section === section
  );
}

export function sendChatMessage(
  courseCode: string,
  section: string,
  content: string,
  author: SectionUser
): ChatMessage {
  const newMsg: ChatMessage = {
    id: `chat-${Date.now()}`,
    courseCode,
    section,
    content,
    author,
    createdAt: new Date(),
  };
  chatDb.push(newMsg);
  return newMsg;
}

export interface ProjectGrade {
  componentName: string;
  marksObtained: number;
  maxMarks: number;
  feedback?: string;
}

export interface StudentGrades {
  id: string;
  name: string;
  email: string;
  ctMarks: number[];
  midMarks: number;
  overallStatus: "Excellent" | "Steady" | "Needs Attention" | "Critical Risk";
  attendance: number;
  projectGrades: ProjectGrade[];
}

const MOCK_GRADES_DB: Record<string, StudentGrades[]> = {
  "CSE 1115::A": [
    { id: "011231001", name: "Arif Khan", email: "arif.khan@example.com", ctMarks: [15, 18, 14], midMarks: 24, overallStatus: "Steady", attendance: 85, projectGrades: [] },
    { id: "011231002", name: "Sadia Rahman", email: "sadia@example.com", ctMarks: [18, 19, 17], midMarks: 28, overallStatus: "Excellent", attendance: 95, projectGrades: [] },
    { id: "011231003", name: "Mira Hossain", email: "mira@example.com", ctMarks: [10, 12, 11], midMarks: 16, overallStatus: "Needs Attention", attendance: 70, projectGrades: [] },
    { id: "011231004", name: "Kazi Mashru", email: "kazi@example.com", ctMarks: [8, 9, 7], midMarks: 11, overallStatus: "Critical Risk", attendance: 55, projectGrades: [] },
    { id: "011231005", name: "Sajid Rahman", email: "sajid@example.com", ctMarks: [14, 15, 16], midMarks: 22, overallStatus: "Steady", attendance: 88, projectGrades: [] },
    { id: "011231010", name: "Aria Khan", email: "aria.khan@university.edu", ctMarks: [16, 17, 18], midMarks: 25, overallStatus: "Excellent", attendance: 91, projectGrades: [] },
  ],
  "CSE 1115::B": [
    { id: "011231006", name: "Tamim Iqbal", email: "tamim.iqbal@example.com", ctMarks: [16, 17, 15], midMarks: 25, overallStatus: "Excellent", attendance: 92, projectGrades: [] },
    { id: "011231007", name: "Mushfiqur Rahim", email: "mushfiq.rahim@example.com", ctMarks: [14, 13, 15], midMarks: 21, overallStatus: "Steady", attendance: 86, projectGrades: [] },
    { id: "011231008", name: "Shakib Al Hasan", email: "shakib.hasan@example.com", ctMarks: [19, 18, 20], midMarks: 29, overallStatus: "Excellent", attendance: 98, projectGrades: [] },
    { id: "011231009", name: "Mustafizur Rahman", email: "mustafiz.rahman@example.com", ctMarks: [9, 10, 8], midMarks: 14, overallStatus: "Needs Attention", attendance: 72, projectGrades: [] },
  ]
};

export function getStudentsForSection(courseCode: string, section: string): StudentGrades[] {
  const key = `${courseCode}::${section}`;
  const storageKey = `disciplan:grades:${key}`;
  if (typeof window !== "undefined") {
    try {
      const stored = window.localStorage.getItem(storageKey);
      if (stored) {
        return JSON.parse(stored) as StudentGrades[];
      }
    } catch (e) {
      console.error(e);
    }
  }

  let list = MOCK_GRADES_DB[key];
  if (!list) {
    list = [
      { id: "011231050", name: "Adnan Sami", email: "adnan.sami@example.com", ctMarks: [14, 16, 15], midMarks: 23, overallStatus: "Steady", attendance: 88, projectGrades: [] },
      { id: "011231051", name: "Nusrat Imrose", email: "nusrat.imrose@example.com", ctMarks: [18, 17, 19], midMarks: 27, overallStatus: "Excellent", attendance: 94, projectGrades: [] },
      { id: "011231052", name: "Tahsan Khan", email: "tahsan@example.com", ctMarks: [11, 13, 10], midMarks: 18, overallStatus: "Needs Attention", attendance: 75, projectGrades: [] },
      { id: "011231053", name: "Minar Rahman", email: "minar.rahman@example.com", ctMarks: [7, 8, 9], midMarks: 12, overallStatus: "Critical Risk", attendance: 60, projectGrades: [] },
    ];
  }

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(list));
    } catch {}
  }
  return list;
}

export function saveStudentsGrades(courseCode: string, section: string, list: StudentGrades[]) {
  const key = `${courseCode}::${section}`;
  const storageKey = `disciplan:grades:${key}`;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(list));
    } catch {}
  }
}

export function deleteDoubt(id: string): boolean {
  const idx = doubtsDb.findIndex(d => d.id === id);
  if (idx !== -1) {
    doubtsDb.splice(idx, 1);
    saveDoubtsToStorage();
    return true;
  }
  return false;
}

export function deleteDoubtAnswer(doubtId: string, answerId: string): boolean {
  const doubt = doubtsDb.find(d => d.id === doubtId);
  if (doubt) {
    const idx = doubt.answers.findIndex(a => a.id === answerId);
    if (idx !== -1) {
      doubt.answers.splice(idx, 1);
      saveDoubtsToStorage();
      return true;
    }
  }
  return false;
}

const DOUBTS_STORAGE_KEY = "disciplan:doubts:db";

export function saveDoubtsToStorage() {
  if (typeof window !== "undefined") {
    localStorage.setItem(DOUBTS_STORAGE_KEY, JSON.stringify(doubtsDb));
  }
}

if (typeof window !== "undefined") {
  try {
    const savedDoubts = localStorage.getItem(DOUBTS_STORAGE_KEY);
    if (savedDoubts) {
      const parsed = JSON.parse(savedDoubts);
      doubtsDb.length = 0;
      parsed.forEach((d: any) => doubtsDb.push({
        ...d,
        createdAt: new Date(d.createdAt),
        answers: d.answers ? d.answers.map((a: any) => ({ ...a, createdAt: new Date(a.createdAt) })) : []
      }));
    }

    // Ensure we have at least one reported doubt for demo purposes
    if (!doubtsDb.some(d => d.reported)) {
      doubtsDb.push({
        id: "dbt-reported-demo",
        courseCode: "CSE 1115",
        section: "A",
        question: "Leaked Midterm Questions PDF??",
        description: "Hey guys, my friend sent me this PDF containing what they claim are the actual midterm questions for tomorrow's exam. Can anyone verify if this is real or if we'll get expelled for opening it?",
        author: { name: "Mira Hossain", role: "student", initials: "MH" },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
        answers: [],
        images: [],
        reported: true,
        reportReason: "academic_dishonesty",
        reportDetails: "Attempting to share/leak official midterm exam solutions or materials."
      });
      saveDoubtsToStorage();
    }
  } catch (e) {
    console.error("Failed to load doubts from storage", e);
  }
}
