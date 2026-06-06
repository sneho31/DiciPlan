import { ROUTINE_DATA } from "./mockRoutine";

export type ForumTag = "Doubt" | "Advice" | "Resource" | "Discussion";

export interface ForumThread {
  id: string;
  courseCode: string;
  title: string;
  body: string;
  author: { name: string; initials: string; role: "student" | "cr" | "faculty" };
  tag: ForumTag;
  upvotes: number;
  replies: number;
  lastActivity: Date;
  resolved: boolean;
  images?: string[];
}

const NOW = Date.now();
const hoursAgo = (h: number) => new Date(NOW - h * 3600_000);

const AUTHORS = [
  { name: "Tahmid R.", initials: "TR", role: "student" as const },
  { name: "Nusrat J.", initials: "NJ", role: "cr" as const },
  { name: "Arif H.", initials: "AH", role: "student" as const },
  { name: "Sadia K.", initials: "SK", role: "student" as const },
  { name: "Dr. Rahman", initials: "DR", role: "faculty" as const },
  { name: "Mahir Z.", initials: "MZ", role: "student" as const },
];

const TEMPLATES: Array<Omit<ForumThread, "id" | "courseCode" | "author" | "lastActivity"> & { hours: number; authorIdx: number }> = [
  {
    title: "Anyone got notes from yesterday's class?",
    body: "Missed the last 20 mins — specifically the part after the second example.",
    tag: "Doubt",
    upvotes: 7,
    replies: 4,
    resolved: true,
    hours: 3,
    authorIdx: 0,
  },
  {
    title: "Tips for surviving the midterm?",
    body: "Seniors / repeaters — what topics weigh the most? Worth memorizing the proofs?",
    tag: "Advice",
    upvotes: 22,
    replies: 11,
    resolved: false,
    hours: 9,
    authorIdx: 1,
  },
  {
    title: "Found a really clean YouTube playlist for this",
    body: "Sharing in case it helps — covers everything up to chapter 4 in ~3 hours.",
    tag: "Resource",
    upvotes: 18,
    replies: 6,
    resolved: false,
    hours: 26,
    authorIdx: 2,
  },
  {
    title: "Is the assignment deadline strict?",
    body: "Faculty mentioned something about a buffer day but I missed it. Anyone confirm?",
    tag: "Doubt",
    upvotes: 5,
    replies: 3,
    resolved: false,
    hours: 14,
    authorIdx: 3,
  },
  {
    title: "Office hours moved to Wednesday",
    body: "Just confirmed with sir. Room same as before.",
    tag: "Discussion",
    upvotes: 12,
    replies: 2,
    resolved: false,
    hours: 30,
    authorIdx: 4,
  },
  {
    title: "Lab 3 — getting weird output on test case 4",
    body: "Pretty sure my logic is right but output is off by one. Anyone hit this?",
    tag: "Doubt",
    upvotes: 9,
    replies: 8,
    resolved: true,
    hours: 48,
    authorIdx: 5,
  },
];

function buildThreads(code: string): ForumThread[] {
  return TEMPLATES.map((t, i) => ({
    id: `${code}-${i}`,
    courseCode: code,
    title: t.title,
    body: t.body,
    tag: t.tag,
    upvotes: t.upvotes + ((code.length * (i + 1)) % 7),
    replies: t.replies,
    resolved: t.resolved,
    lastActivity: hoursAgo(t.hours),
    author: AUTHORS[t.authorIdx],
  }));
}

export const forumThreadsByCourse: Record<string, ForumThread[]> = Object.fromEntries(
  ROUTINE_DATA.map((c) => [c.course_code, buildThreads(c.course_code)]),
);

// Import comments array from mockBlog to seed forum comments
import { comments } from "./mockBlog";

// Seed comments for forum threads to match their replies count
const seedComments = () => {
  const mockCommentsData: Record<
    number,
    Array<{
      body: string;
      authorIdx: number;
      replies?: Array<{
        body: string;
        authorIdx: number;
        replies?: Array<{ body: string; authorIdx: number }>;
      }>;
    }>
  > = {
    0: [
      {
        body: "I have the first half written down. Will scan and upload them here in an hour.",
        authorIdx: 1,
        replies: [
          { body: "That would be a lifesaver! Thanks Nusrat.", authorIdx: 0 }
        ]
      },
      {
        body: "Yesterday's class was mostly covering the midterm prep outline and virtual dispatch examples.",
        authorIdx: 4,
        replies: [
          { body: "Thank you, sir! I will study those topics.", authorIdx: 3 }
        ]
      }
    ],
    1: [
      {
        body: "Focus on code-tracing questions. 40% of the marks are literally just dry running Java code.",
        authorIdx: 4,
        replies: [
          {
            body: "Are the tracing questions multiple choice or write-out?",
            authorIdx: 0,
            replies: [
              { body: "Write-out. You have to show the final console output.", authorIdx: 4 }
            ]
          }
        ]
      },
      {
        body: "Don't memorize the proofs, just understand the derivation steps. Past papers help a lot.",
        authorIdx: 2,
        replies: [
          {
            body: "Where can we find past papers?",
            authorIdx: 3,
            replies: [
              { body: "They are in the Shared Drive under Resources -> Past Papers.", authorIdx: 1 }
            ]
          }
        ]
      },
      {
        body: "Make sure you understand interface vs abstract class differences. There is ALWAYS a theory question on this.",
        authorIdx: 1,
        replies: [
          { body: "Yes! Also nested classes are worth brushing up on.", authorIdx: 5 }
        ]
      }
    ],
    2: [
      {
        body: "Is this the one by Abdul Bari? He's legendary.",
        authorIdx: 0,
        replies: [
          { body: "Yep! Especially the inheritance section. He explains it step by step.", authorIdx: 2 }
        ]
      },
      {
        body: "This is super helpful, thanks for sharing!",
        authorIdx: 3,
        replies: [
          { body: "Welcome! Happy to help.", authorIdx: 2 }
        ]
      }
    ],
    3: [
      {
        body: "Usually there's a 10% penalty per late day, unless you have a valid reason.",
        authorIdx: 1,
        replies: [
          { body: "Confirmed with CR, we do have a 24h grace period for this specific submission.", authorIdx: 5 }
        ]
      }
    ],
    4: [
      {
        body: "Is the time still 2 PM?",
        authorIdx: 3,
        replies: [
          { body: "Yes, 2 PM to 4 PM.", authorIdx: 4 }
        ]
      }
    ],
    5: [
      {
        body: "Double check your loop termination condition. It's likely a '<' vs '<=' issue.",
        authorIdx: 4,
        replies: [
          { body: "That was exactly it! I was off-by-one because of my loop bound. Thanks sir!", authorIdx: 5 }
        ]
      },
      {
        body: "Same here. Test case 4 had an empty input edge case that caused mine to fail.",
        authorIdx: 2,
        replies: [
          { body: "Ah, good catch, I need to check for empty inputs too.", authorIdx: 0 }
        ]
      }
    ]
  };

  Object.entries(forumThreadsByCourse).forEach(([code, threads]) => {
    threads.forEach((thread, idx) => {
      const mockComments = mockCommentsData[idx] ?? [];
      let commentCounter = 1;

      const insertComment = (cData: any, parentId: string | null): string => {
        const cId = `f-comm-${thread.id}-${commentCounter++}`;
        comments.push({
          id: cId,
          postId: thread.id,
          parentId,
          author: {
            name: AUTHORS[cData.authorIdx].name,
            initials: AUTHORS[cData.authorIdx].initials,
            role: AUTHORS[cData.authorIdx].role === "cr" ? "student" : AUTHORS[cData.authorIdx].role
          },
          body: cData.body,
          createdAt: hoursAgo(thread.hours + 2),
          upvotes: Math.floor(Math.random() * 8) + 1,
          downvotes: 0
        });

        if (cData.replies) {
          cData.replies.forEach((r: any) => insertComment(r, cId));
        }
        return cId;
      };

      mockComments.forEach((c) => insertComment(c, null));
    });
  });
};

seedComments();

import { registerOnCommentAdded } from "@/lib/blog";

// Increment the replies count of a thread when a new comment is posted
registerOnCommentAdded((postId) => {
  Object.values(forumThreadsByCourse).forEach((threads) => {
    const thread = threads.find((t) => t.id === postId);
    if (thread) {
      thread.replies += 1;
    }
  });
});

export function addForumThread(
  code: string,
  title: string,
  body: string,
  tag: ForumTag,
  author: { name: string; initials: string; role: "student" | "cr" | "faculty" },
  images?: string[]
): ForumThread {
  const newThread: ForumThread = {
    id: `f-${code}-${Date.now()}`,
    courseCode: code,
    title,
    body,
    tag,
    author,
    upvotes: 0,
    replies: 0,
    lastActivity: new Date(),
    resolved: false,
    images,
  };
  if (!forumThreadsByCourse[code]) {
    forumThreadsByCourse[code] = [];
  }
  forumThreadsByCourse[code].unshift(newThread);
  return newThread;
}

export function forumThreadsFor(code: string): ForumThread[] {
  return forumThreadsByCourse[code] ?? [];
}

export function forumStatsFor(code: string): { total: number; openDoubts: number } {
  const threads = forumThreadsFor(code);
  return {
    total: threads.length,
    openDoubts: threads.filter((t) => t.tag === "Doubt" && !t.resolved).length,
  };
}

