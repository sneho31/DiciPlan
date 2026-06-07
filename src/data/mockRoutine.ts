export interface CourseOffering {
  program: string;
  course_code: string;
  title: string;
  section: string;
  rooms: string[];
  days: string[];
  times: string[];
  faculty_name: string;
  faculty_initial: string;
  credit: number;
}

export const ROUTINE_DATA: CourseOffering[] = [
  {
    program: "BSCSE",
    course_code: "CSE 1115",
    title: "Object Oriented Programming",
    section: "A",
    rooms: ["405", "405"],
    days: ["Sun", "Wed"],
    times: ["08:30 AM - 09:50 AM", "08:30 AM - 09:50 AM"],
    faculty_name: "Md. Tanvir Raihan",
    faculty_initial: "MTR",
    credit: 3,
  },
  {
    program: "BSCSE",
    course_code: "CSE 1115",
    title: "Object Oriented Programming",
    section: "B",
    rooms: ["406", "406"],
    days: ["Sun", "Wed"],
    times: ["10:00 AM - 11:20 AM", "10:00 AM - 11:20 AM"],
    faculty_name: "Md. Tanvir Raihan",
    faculty_initial: "MTR",
    credit: 3,
  },
  {
    program: "BSCSE",
    course_code: "CSE 1111",
    title: "Structured Programming Language",
    section: "R",
    rooms: ["404", "404"],
    days: ["Sun", "Wed"],
    times: ["01:51 PM - 03:10 PM", "01:51 PM - 03:10 PM"],
    faculty_name: "Khushnur Binte Jahangir",
    faculty_initial: "KBJ",
    credit: 3,
  },
  {
    program: "BSCSE",
    course_code: "CSE 1112",
    title: "Structured Programming Language Laboratory",
    section: "C",
    rooms: ["522 (Computer Lab)"],
    days: ["Sun"],
    times: ["11:11 AM - 01:40 PM"],
    faculty_name: "Shoib Ahmed Shourav",
    faculty_initial: "SAhSh",
    credit: 1,
  },
  {
    program: "BSCSE",
    course_code: "CSE 3522",
    title: "Database Management Systems Laboratory",
    section: "F",
    rooms: ["422 (Computer Lab)"],
    days: ["Mon"],
    times: ["02:00 PM - 04:30 PM"],
    faculty_name: "Farhan Anan Himu",
    faculty_initial: "FAH",
    credit: 1,
  },
];

export function getUniquePrograms(): string[] {
  return Array.from(new Set(ROUTINE_DATA.map((c) => c.program)));
}

export function getUniqueCourses(): { code: string; title: string }[] {
  const map = new Map<string, string>();
  for (const c of ROUTINE_DATA) if (!map.has(c.course_code)) map.set(c.course_code, c.title);
  return Array.from(map, ([code, title]) => ({ code, title })).sort((a, b) =>
    a.code.localeCompare(b.code),
  );
}

export function getSectionsFor(courseCode: string): string[] {
  return ROUTINE_DATA.filter((c) => c.course_code === courseCode).map((c) => c.section);
}

export function findOffering(courseCode: string, section: string): CourseOffering | undefined {
  return ROUTINE_DATA.find((c) => c.course_code === courseCode && c.section === section);
}
