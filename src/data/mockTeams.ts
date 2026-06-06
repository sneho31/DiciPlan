import { tasks as dashboardTasks, calendarEvents as dashboardEvents } from "@/lib/dashboard-data";

export interface TeamMember {
  name?: string;
  email: string;
  status: "accepted" | "pending" | "rejected";
  pendingTasks: string[];
}

export interface TeamTask {
  id: string;
  title: string;
  description?: string;
  assignedToEmail?: string;
  assignedToName?: string;
  dueDate: Date;
  status: "pending" | "completed";
}

export interface ImportantDate {
  id: string;
  title: string;
  date: Date;
  description?: string;
}

export interface TeamAnnouncement {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  authorName: string;
}

export interface Team {
  id: string;
  teamName: string;
  leaderName: string;
  leaderEmail: string;
  courseCode: string;
  courseTitle: string;
  members: TeamMember[];
  tasks?: TeamTask[];
  importantDates?: ImportantDate[];
  announcements?: TeamAnnouncement[];
}

const now = new Date();
const d = (days: number, hours = 0) => {
  const x = new Date(now);
  x.setDate(x.getDate() + days);
  x.setHours(x.getHours() + hours);
  return x;
};

// In-memory teams mock database
const teamsDb: Team[] = [
  {
    id: "team-1",
    teamName: "Quatro",
    leaderName: "Sneho",
    leaderEmail: "sneho@example.com",
    courseCode: "CSE 3522",
    courseTitle: "Database Mgmt. Sys. Lab",
    members: [
      {
        name: "Sneho",
        email: "sneho@example.com",
        status: "accepted",
        pendingTasks: []
      },
      {
        name: "Atika",
        email: "atika@example.com",
        status: "accepted",
        pendingTasks: []
      },
      {
        name: "Sadia",
        email: "sadia@example.com",
        status: "accepted",
        pendingTasks: []
      },
      {
        name: "Nahin",
        email: "nahin@example.com",
        status: "accepted",
        pendingTasks: []
      }
    ],
    tasks: [
      {
        id: "q-t1",
        title: "Define ER diagram relationship cardinality",
        description: "Specify binary and ternary relationship cardinality constraints",
        assignedToEmail: "sneho@example.com",
        assignedToName: "Sneho",
        dueDate: d(3),
        status: "pending"
      },
      {
        id: "q-t2",
        title: "Draft normalization report up to 3NF",
        description: "Verify dependencies and normal forms functional relations",
        assignedToEmail: "sneho@example.com",
        assignedToName: "Sneho",
        dueDate: d(7),
        status: "pending"
      },
      {
        id: "q-t3",
        title: "Implement schema creation SQL script",
        description: "Write CREATE TABLE statements with constraint keys",
        assignedToEmail: "atika@example.com",
        assignedToName: "Atika",
        dueDate: d(2),
        status: "pending"
      },
      {
        id: "q-t4",
        title: "Write procedures for user login log trigger",
        description: "Implement trigger constraints for user session security logs",
        assignedToEmail: "sadia@example.com",
        assignedToName: "Sadia",
        dueDate: d(5),
        status: "pending"
      },
      {
        id: "q-t5",
        title: "Optimize index scans on composite keys",
        description: "Measure index seek vs scan times under heavy tables",
        assignedToEmail: "nahin@example.com",
        assignedToName: "Nahin",
        dueDate: d(4),
        status: "pending"
      }
    ],
    importantDates: [
      {
        id: "q-d1",
        title: "Project Prototype Presentation",
        date: d(6),
        description: "Present initial schema validation diagrams to Faculty"
      }
    ],
    announcements: [
      {
        id: "q-a1",
        title: "Cardinals check sheet uploaded",
        content: "Hey, check LMS cardinals sheets before writing schema keys.",
        createdAt: d(-2),
        authorName: "Sneho"
      }
    ]
  },
  {
    id: "team-2",
    teamName: "Binary Bosses",
    leaderName: "Arif Khan",
    leaderEmail: "arif.khan@example.com",
    courseCode: "CSE 1112",
    courseTitle: "Structured Prog. Lab",
    members: [
      {
        name: "Arif Khan",
        email: "arif.khan@example.com",
        status: "accepted",
        pendingTasks: []
      },
      {
        name: "Mira Hossain",
        email: "mira@example.com",
        status: "accepted",
        pendingTasks: []
      },
      {
        name: "Sajid Rahman",
        email: "sajid@example.com",
        status: "accepted",
        pendingTasks: []
      }
    ],
    tasks: [
      {
        id: "bb-t1",
        title: "Implement recursive tree traversal functions",
        description: "Implement BST search preorder and postorder recursive helper functions",
        assignedToEmail: "arif.khan@example.com",
        assignedToName: "Arif Khan",
        dueDate: d(3),
        status: "pending"
      },
      {
        id: "bb-t2",
        title: "Validate file pointers exception boundaries",
        description: "Catch file stream null reference conditions on empty buffers",
        assignedToEmail: "arif.khan@example.com",
        assignedToName: "Arif Khan",
        dueDate: d(5),
        status: "pending"
      },
      {
        id: "bb-t3",
        title: "Format tabular console stdout reports",
        description: "Align stdout columns using printf pads",
        assignedToEmail: "mira@example.com",
        assignedToName: "Mira Hossain",
        dueDate: d(4),
        status: "pending"
      },
      {
        id: "bb-t4",
        title: "Fix file buffering streams stack-overflow bug",
        description: "Resolve recursive stack buffer overflow",
        assignedToEmail: "sajid@example.com",
        assignedToName: "Sajid Rahman",
        dueDate: d(2),
        status: "pending"
      }
    ],
    importantDates: [
      {
        id: "bb-d1",
        title: "Prototype Lab Code Evaluation",
        date: d(6),
        description: "Perform recursive search tracing in front of Shoib Sir"
      },
      {
        id: "bb-d2",
        title: "Final Lab Code Submission",
        date: d(12),
        description: "Commit the final code repo in ZIP format"
      }
    ],
    announcements: [
      {
        id: "bb-a1",
        title: "Lab repository evaluates on Friday",
        content: "Hi all, please push your changes. Evaluation starts this week.",
        createdAt: d(-1),
        authorName: "Arif Khan"
      }
    ]
  },
  {
    id: "team-3",
    teamName: "Data Wizards",
    leaderName: "Sadia Rahman",
    leaderEmail: "sadia@example.com",
    courseCode: "CSE 3522",
    courseTitle: "Database Mgmt. Sys. Lab",
    members: [
      {
        name: "Sadia Rahman",
        email: "sadia@example.com",
        status: "accepted",
        pendingTasks: []
      },
      {
        name: "Arif Khan",
        email: "arif.khan@example.com",
        status: "pending",
        pendingTasks: []
      }
    ],
    tasks: [],
    importantDates: [],
    announcements: []
  }
];

// Helper to sync to dashboard
export function syncToDashboard(team: Team) {
  const prefix = `team-${team.id}-`;

  // 1. Remove old items
  let idx = 0;
  while (idx < dashboardTasks.length) {
    if (dashboardTasks[idx]?.id?.startsWith(prefix)) {
      dashboardTasks.splice(idx, 1);
    } else {
      idx++;
    }
  }

  idx = 0;
  while (idx < dashboardEvents.length) {
    if (dashboardEvents[idx]?.id?.startsWith(prefix)) {
      dashboardEvents.splice(idx, 1);
    } else {
      idx++;
    }
  }

  // 2. Sync active tasks assigned to arif.khan@example.com
  team.tasks?.forEach((task) => {
    if (task.assignedToEmail === "arif.khan@example.com" && task.status === "pending") {
      dashboardTasks.push({
        id: `${prefix}task-${task.id}`,
        title: `[${team.teamName}] ${task.title}`,
        course: team.courseCode,
        start: new Date(),
        due: task.dueDate,
        urgency: "Med"
      });

      dashboardEvents.push({
        id: `${prefix}task-${task.id}`,
        title: `Team Task: ${task.title}`,
        date: task.dueDate,
        type: "team"
      });
    }
  });

  // 3. Sync important dates
  team.importantDates?.forEach((date) => {
    dashboardEvents.push({
      id: `${prefix}date-${date.id}`,
      title: `[${team.teamName}] ${date.title}`,
      date: date.date,
      type: "deadline"
    });
  });
}

// Initial Sync for seeded database items
teamsDb.forEach((team) => syncToDashboard(team));

export function getTeams(): Team[] {
  return teamsDb;
}

export function addTeam(
  teamName: string,
  leaderName: string,
  leaderEmail: string,
  courseCode: string,
  courseTitle: string,
  invitedEmails: string[]
): Team {
  const leaderMember: TeamMember = {
    name: leaderName,
    email: leaderEmail,
    status: "accepted",
    pendingTasks: []
  };

  const members: TeamMember[] = [leaderMember];
  invitedEmails.forEach((email) => {
    if (email.trim()) {
      members.push({
        email: email.trim(),
        status: "pending",
        pendingTasks: []
      });
    }
  });

  const newTeam: Team = {
    id: `team-${Date.now()}`,
    teamName,
    leaderName,
    leaderEmail,
    courseCode,
    courseTitle,
    members,
    tasks: [],
    importantDates: [],
    announcements: []
  };
  teamsDb.push(newTeam);
  syncToDashboard(newTeam);
  return newTeam;
}

export function respondToInvitation(
  teamId: string,
  email: string,
  userName: string,
  response: "accepted" | "rejected"
): boolean {
  const team = teamsDb.find((t) => t.id === teamId);
  if (!team) return false;

  const mIndex = team.members.findIndex((m) => m.email === email);
  if (mIndex === -1) return false;

  if (response === "accepted") {
    team.members[mIndex].status = "accepted";
    team.members[mIndex].name = userName;
  } else {
    team.members.splice(mIndex, 1);
  }
  syncToDashboard(team);
  return true;
}

export function leaveTeam(teamId: string, email: string): boolean {
  const team = teamsDb.find((t) => t.id === teamId);
  if (!team) return false;

  const mIndex = team.members.findIndex((m) => m.email === email);
  if (mIndex !== -1) {
    team.members.splice(mIndex, 1);
    syncToDashboard(team);
    return true;
  }
  return false;
}

export function deleteTeam(teamId: string): boolean {
  const index = teamsDb.findIndex((t) => t.id === teamId);
  if (index !== -1) {
    const team = teamsDb[index];
    teamsDb.splice(index, 1);
    
    // Clear dashboard items
    const prefix = `team-${team.id}-`;
    let idx = 0;
    while (idx < dashboardTasks.length) {
      if (dashboardTasks[idx]?.id?.startsWith(prefix)) {
        dashboardTasks.splice(idx, 1);
      } else {
        idx++;
      }
    }
    idx = 0;
    while (idx < dashboardEvents.length) {
      if (dashboardEvents[idx]?.id?.startsWith(prefix)) {
        dashboardEvents.splice(idx, 1);
      } else {
        idx++;
      }
    }
    return true;
  }
  return false;
}

// ---------------- TEAM DETAIL COMPONENT ACTIONS ----------------

export function addTeamTask(
  teamId: string,
  title: string,
  description?: string,
  assignedToEmail?: string,
  assignedToName?: string,
  dueDate?: Date
): TeamTask | null {
  const team = teamsDb.find((t) => t.id === teamId);
  if (!team) return null;

  const newTask: TeamTask = {
    id: `task-${Date.now()}`,
    title,
    description,
    assignedToEmail,
    assignedToName,
    dueDate: dueDate || new Date(),
    status: "pending"
  };

  if (!team.tasks) team.tasks = [];
  team.tasks.push(newTask);
  syncToDashboard(team);
  return newTask;
}

export function editTeamTask(
  teamId: string,
  taskId: string,
  title: string,
  description?: string,
  assignedToEmail?: string,
  assignedToName?: string,
  dueDate?: Date
): boolean {
  const team = teamsDb.find((t) => t.id === teamId);
  if (!team || !team.tasks) return false;

  const task = team.tasks.find((t) => t.id === taskId);
  if (!task) return false;

  task.title = title;
  task.description = description;
  task.assignedToEmail = assignedToEmail;
  task.assignedToName = assignedToName;
  if (dueDate) task.dueDate = dueDate;

  syncToDashboard(team);
  return true;
}

export function deleteTeamTask(teamId: string, taskId: string): boolean {
  const team = teamsDb.find((t) => t.id === teamId);
  if (!team || !team.tasks) return false;

  const index = team.tasks.findIndex((t) => t.id === taskId);
  if (index !== -1) {
    team.tasks.splice(index, 1);
    syncToDashboard(team);
    return true;
  }
  return false;
}

export function assignMemberToTask(
  teamId: string,
  taskId: string,
  email: string,
  name: string
): boolean {
  const team = teamsDb.find((t) => t.id === teamId);
  if (!team || !team.tasks) return false;

  const task = team.tasks.find((t) => t.id === taskId);
  if (!task) return false;

  task.assignedToEmail = email;
  task.assignedToName = name;

  syncToDashboard(team);
  return true;
}

export function toggleTeamTaskStatus(teamId: string, taskId: string): boolean {
  const team = teamsDb.find((t) => t.id === teamId);
  if (!team || !team.tasks) return false;

  const task = team.tasks.find((t) => t.id === taskId);
  if (!task) return false;

  task.status = task.status === "pending" ? "completed" : "pending";
  syncToDashboard(team);
  return true;
}

export function addImportantDate(
  teamId: string,
  title: string,
  date: Date,
  description?: string
): ImportantDate | null {
  const team = teamsDb.find((t) => t.id === teamId);
  if (!team) return null;

  const newDate: ImportantDate = {
    id: `date-${Date.now()}`,
    title,
    date,
    description
  };

  if (!team.importantDates) team.importantDates = [];
  team.importantDates.push(newDate);
  syncToDashboard(team);
  return newDate;
}

export function addTeamAnnouncement(
  teamId: string,
  title: string,
  content: string,
  authorName: string
): TeamAnnouncement | null {
  const team = teamsDb.find((t) => t.id === teamId);
  if (!team) return null;

  const newAnn: TeamAnnouncement = {
    id: `ann-${Date.now()}`,
    title,
    content,
    createdAt: new Date(),
    authorName
  };

  if (!team.announcements) team.announcements = [];
  team.announcements.push(newAnn);
  return newAnn;
}
