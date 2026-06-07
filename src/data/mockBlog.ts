export type AuthorRole = "student" | "faculty" | "admin";

export interface Author {
  name: string;
  initials: string;
  role: AuthorRole;
}

export interface BlogPost {
  id: string;
  courseCode: string;
  title: string;
  excerpt: string;
  body: string;
  tags: string[];
  readTimeMin: number;
  author: Author;
  createdAt: Date;
  upvotes: number;
  downvotes: number;
  isAdminCurated: boolean;
  commentCount: number;
  isPinned?: boolean;
  reported?: boolean;
  reportReason?: string;
  reportDetails?: string;
}

export interface Comment {
  id: string;
  postId: string;
  parentId: string | null;
  author: Author;
  body: string;
  createdAt: Date;
  upvotes: number;
  downvotes: number;
  isVerified?: boolean;
  reported?: boolean;
  reportReason?: string;
  reportDetails?: string;
}

const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};

const authors = {
  tanvir: { name: "Md. Tanvir Raihan", initials: "MTR", role: "faculty" as AuthorRole },
  khushnur: { name: "Khushnur Binte Jahangir", initials: "KBJ", role: "faculty" as AuthorRole },
  farhan: { name: "Farhan Anan Himu", initials: "FAH", role: "faculty" as AuthorRole },
  shoib: { name: "Shoib Ahmed Shourav", initials: "SAS", role: "faculty" as AuthorRole },
  admin: { name: "DisciPlan Team", initials: "DP", role: "admin" as AuthorRole },
  arif: { name: "Arif Khan", initials: "AK", role: "student" as AuthorRole },
  mira: { name: "Mira Hossain", initials: "MH", role: "student" as AuthorRole },
  sajid: { name: "Sajid Rahman", initials: "SR", role: "student" as AuthorRole },
  nabila: { name: "Nabila Chowdhury", initials: "NC", role: "student" as AuthorRole },
  sneho: { name: "Sneho", initials: "SN", role: "student" as AuthorRole },
  atika: { name: "Atika", initials: "AT", role: "student" as AuthorRole },
  sadia: { name: "Sadia", initials: "SD", role: "student" as AuthorRole },
  nahin: { name: "Nahin", initials: "NH", role: "student" as AuthorRole },
};

export const blogPosts: BlogPost[] = [
  {
    id: "p0",
    courseCode: "CSE 1115",
    title: "Course resources hub is now live",
    excerpt: "Lecture slides, recordings, and past papers are all in one place under the Resources tab.",
    body: `We've consolidated every CSE 1115 resource — slides, lab handouts, recordings, and past papers — into a single hub.\n\nUse the Resources tab on this course page to browse. Faculty will keep this updated through the term.`,
    tags: ["announcement", "resources"],
    readTimeMin: 1,
    author: authors.admin,
    createdAt: daysAgo(12),
    upvotes: 62,
    downvotes: 0,
    isAdminCurated: false,
    commentCount: 0,
  },
  {
    id: "p1",
    courseCode: "CSE 1115",
    title: "How I finally understood polymorphism in Java",
    excerpt: "It took me three weeks and one whiteboard moment. Here's the analogy that finally clicked.",
    body: `Polymorphism confused me for the longest time. I kept hearing "same interface, different behavior" and nodding like I got it.\n\nThen our TA drew a single line on the board: \`Shape s = new Circle();\`. The variable is a Shape, the object is a Circle. When you call \`s.area()\`, Java looks at the *object*, not the variable.\n\nThat's it. That's the whole thing. Once I saw it that way, every override, every abstract method, every interface suddenly fell into place.\n\nIf you're stuck, draw the box for the variable and the box for the object separately. Trust me.`,
    tags: ["oop", "java", "study-tips"],
    readTimeMin: 3,
    author: authors.arif,
    createdAt: daysAgo(2),
    upvotes: 47,
    downvotes: 2,
    isAdminCurated: false,
    commentCount: 26,
  },
  {
    id: "p2",
    courseCode: "CSE 1115",
    title: "Midterm coverage and what to focus on",
    excerpt: "Official scope for the upcoming midterm plus a few tips from past papers.",
    body: `The midterm will cover classes, inheritance, polymorphism, and interfaces. Exception handling will *not* be on this exam — that lands on the final.\n\nLast year roughly 40% of marks came from code-tracing questions. Practice reading code, not just writing it.\n\nGood luck.`,
    tags: ["midterm", "announcement"],
    readTimeMin: 2,
    author: authors.tanvir,
    createdAt: daysAgo(1),
    upvotes: 128,
    downvotes: 0,
    isAdminCurated: false,
    commentCount: 2,
  },
  {
    id: "p3",
    courseCode: "CSE 1111",
    title: "Pointers, finally explained without the scary diagrams",
    excerpt: "A short guide that treats pointers as 'just another variable that holds an address'.",
    body: `Stop thinking of pointers as arrows. Think of them as variables that happen to store an address.\n\n\`int x = 5;\` — x is a box with 5 in it.\n\`int* p = &x;\` — p is a box that holds the *address* of x.\n\nThat's the whole mental model. Dereferencing (\`*p\`) just means "go look in the box at that address".`,
    tags: ["c", "pointers"],
    readTimeMin: 4,
    author: authors.mira,
    createdAt: daysAgo(5),
    upvotes: 62,
    downvotes: 3,
    isAdminCurated: false,
    commentCount: 3,
  },
  {
    id: "p4",
    courseCode: "CSE 1111",
    title: "Quiz on Wednesday — topic scope",
    excerpt: "Quiz 3 covers loops, arrays, and functions. Bring a pen.",
    body: `Topics: loops (for, while, do-while), arrays (1D and 2D), and functions including pass-by-value.\n\nNo MCQs this time. Two short code-tracing problems and one small write problem. 30 minutes.`,
    tags: ["quiz", "announcement"],
    readTimeMin: 1,
    author: authors.khushnur,
    createdAt: daysAgo(0),
    upvotes: 84,
    downvotes: 1,
    isAdminCurated: false,
    commentCount: 1,
  },
  {
    id: "p5",
    courseCode: "CSE 1112",
    title: "Common recursion mistakes I see in lab",
    excerpt: "After grading 50 submissions, here are the three bugs everyone makes.",
    body: `1. **Forgetting the base case.** Half of the broken submissions just stack-overflow.\n2. **Wrong base case condition.** \`n == 0\` vs \`n <= 0\` matters when inputs can be negative.\n3. **Mutating shared state.** If you pass an array, remember the recursive call sees the same array.\n\nFix these three and your lab average goes up a full grade.`,
    tags: ["recursion", "lab", "tips"],
    readTimeMin: 2,
    author: authors.shoib,
    createdAt: daysAgo(3),
    upvotes: 39,
    downvotes: 0,
    isAdminCurated: false,
    commentCount: 2,
  },
  {
    id: "p6",
    courseCode: "CSE 3522",
    title: "Joins cheat sheet for the lab quiz",
    excerpt: "INNER, LEFT, RIGHT, FULL — a one-page visual to keep next to your editor.",
    body: `INNER JOIN: only rows where the key exists in both tables.\nLEFT JOIN: everything from the left, matched from the right (NULL if missing).\nRIGHT JOIN: mirror of LEFT.\nFULL OUTER JOIN: everything from both, NULLs where there's no match.\n\nIf you can draw the Venn diagram, you can write the query.`,
    tags: ["sql", "joins", "cheatsheet"],
    readTimeMin: 3,
    author: authors.sajid,
    createdAt: daysAgo(4),
    upvotes: 71,
    downvotes: 1,
    isAdminCurated: false,
    commentCount: 2,
  },
  {
    id: "p7",
    courseCode: "CSE 3522",
    title: "Lab project rubric posted",
    excerpt: "Read the rubric before you start. Half of last term's deductions were avoidable.",
    body: `The rubric is now in the shared drive. Key points:\n\n- Schema must be at least 3NF.\n- Every query needs a short comment explaining intent.\n- Demos are individual, not by group.`,
    tags: ["project", "announcement"],
    readTimeMin: 1,
    author: authors.farhan,
    createdAt: daysAgo(6),
    upvotes: 56,
    downvotes: 0,
    isAdminCurated: false,
    commentCount: 1,
  },
  {
    id: "p8",
    courseCode: "CSE 2215",
    title: "When to pick a hashmap vs a tree",
    excerpt: "Both give you fast lookup. The decision is almost never about speed.",
    body: `Hashmap: O(1) average lookup, no ordering, hash quality matters.\nBalanced tree (red-black, AVL): O(log n) lookup, *ordered*, predictable.\n\nIf you ever need range queries or sorted iteration, the tree wins even though it looks slower on paper.`,
    tags: ["data-structures", "interview"],
    readTimeMin: 3,
    author: authors.nabila,
    createdAt: daysAgo(7),
    upvotes: 33,
    downvotes: 1,
    isAdminCurated: false,
    commentCount: 0,
  },
  {
    id: "p9",
    courseCode: "CSE 2217",
    title: "DP intuition: stop memorizing patterns",
    excerpt: "Every DP problem is just 'what's my state, and what's my transition'.",
    body: `If you can answer:\n\n1. What variables describe a subproblem?\n2. How does a smaller subproblem give me the answer to a bigger one?\n\n…you can solve the problem. Patterns (knapsack, LIS, etc.) are just *instances* of that template.`,
    tags: ["algorithms", "dp"],
    readTimeMin: 4,
    author: authors.arif,
    createdAt: daysAgo(8),
    upvotes: 91,
    downvotes: 2,
    isAdminCurated: false,
    commentCount: 0,
  },
  {
    id: "p10",
    courseCode: "CSE 3315",
    title: "Welcome post — what to expect this term",
    excerpt: "Course structure, grading breakdown, and how to get the most out of the labs.",
    body: `Welcome. This is one of the heaviest 3-credit courses you'll take. Plan accordingly.\n\nGrading: 30% midterm, 40% final, 20% labs, 10% participation. Labs are individual unless announced.\n\nCome to office hours. Seriously.`,
    tags: ["welcome", "syllabus"],
    readTimeMin: 2,
    author: authors.admin,
    createdAt: daysAgo(10),
    upvotes: 44,
    downvotes: 0,
    isAdminCurated: true,
    commentCount: 0,
  },
];

export const comments: Comment[] = [
  // p1
  { id: "c1", postId: "p1", parentId: null, author: authors.mira, body: "This is the analogy I needed two weeks ago. Thanks.", createdAt: daysAgo(1), upvotes: 12, downvotes: 0 },
  { id: "c2", postId: "p1", parentId: "c1", author: authors.arif, body: "Glad it helped! The whiteboard moment is everything.", createdAt: daysAgo(1), upvotes: 5, downvotes: 0 },
  { id: "c3", postId: "p1", parentId: "c2", author: authors.sajid, body: "Saving this for when I inevitably forget again.", createdAt: daysAgo(1), upvotes: 3, downvotes: 0 },
  { id: "c4", postId: "p1", parentId: null, author: authors.tanvir, body: "Nice write-up. Adding it to the recommended reading list.", createdAt: daysAgo(0), upvotes: 22, downvotes: 0 },

  // p1 — extended demo thread
  { id: "c16", postId: "p1", parentId: null, author: authors.nabila, body: "Honestly this clicked for me too. The variable-vs-object distinction is the *whole* concept and nobody says it out loud.", createdAt: daysAgo(2), upvotes: 34, downvotes: 1 },
  { id: "c17", postId: "p1", parentId: "c16", author: authors.arif, body: "Right? I feel like the textbook spends 12 pages on it and still doesn't say that one sentence.", createdAt: daysAgo(2), upvotes: 18, downvotes: 0 },
  { id: "c18", postId: "p1", parentId: "c17", author: authors.mira, body: "Textbooks: 'Polymorphism allows objects of different types to be treated uniformly through a common interface.' Me: 'cool, what does that mean'", createdAt: daysAgo(2), upvotes: 27, downvotes: 0 },
  { id: "c19", postId: "p1", parentId: "c18", author: authors.sajid, body: "Lol the gap between textbook English and human English in this course is wild.", createdAt: daysAgo(1), upvotes: 11, downvotes: 0 },
  { id: "c20", postId: "p1", parentId: "c19", author: authors.nabila, body: "Someone should make a 'CS terms, translated' wiki.", createdAt: daysAgo(1), upvotes: 9, downvotes: 0 },
  { id: "c21", postId: "p1", parentId: "c20", author: authors.arif, body: "I'd contribute. Half the pull requests would just be 'this means: it depends'.", createdAt: daysAgo(1), upvotes: 6, downvotes: 0 },
  { id: "c22", postId: "p1", parentId: "c21", author: authors.mira, body: "And the other half would be 'this is just a for-loop'.", createdAt: daysAgo(0), upvotes: 4, downvotes: 0 },
  { id: "c23", postId: "p1", parentId: "c22", author: authors.sajid, body: "Stop you're making me emotional.", createdAt: daysAgo(0), upvotes: 2, downvotes: 0 },

  // p1 — fan-out root
  { id: "c24", postId: "p1", parentId: null, author: authors.sajid, body: "Quick question: does this still work the same way with abstract classes, or is that a different mechanism?", createdAt: daysAgo(1), upvotes: 15, downvotes: 0 },
  { id: "c25", postId: "p1", parentId: "c24", author: authors.tanvir, body: "Same mechanism — virtual dispatch. Abstract classes just force you to override the method; the runtime lookup is identical.", createdAt: daysAgo(1), upvotes: 24, downvotes: 0 },
  { id: "c26", postId: "p1", parentId: "c24", author: authors.mira, body: "Yeah, the abstract keyword is a compile-time constraint. Polymorphism is the runtime behavior. Different layers.", createdAt: daysAgo(1), upvotes: 12, downvotes: 0 },
  { id: "c27", postId: "p1", parentId: "c24", author: authors.arif, body: "Think of abstract as 'you must override this' and polymorphism as 'when you call it, Java picks the right one'. Two separate things working together.", createdAt: daysAgo(1), upvotes: 9, downvotes: 0 },
  { id: "c28", postId: "p1", parentId: "c24", author: authors.nabila, body: "Also: interfaces behave the same way. The dispatch rule is the object's actual class, every time.", createdAt: daysAgo(1), upvotes: 7, downvotes: 0 },

  // p1 — controversial take
  { id: "c29", postId: "p1", parentId: null, author: authors.sajid, body: "Hot take: OOP is overrated and we should just use functions. Polymorphism is a workaround for inheritance being a bad idea.", createdAt: daysAgo(1), upvotes: 14, downvotes: 19 },
  { id: "c30", postId: "p1", parentId: "c29", author: authors.nabila, body: "Strong disagree. Composition + polymorphism without inheritance is still OOP and it's great.", createdAt: daysAgo(1), upvotes: 11, downvotes: 2 },
  { id: "c31", postId: "p1", parentId: "c29", author: authors.mira, body: "this is bait", createdAt: daysAgo(0), upvotes: 22, downvotes: 1 },

  // p1 — short root + admin
  { id: "c32", postId: "p1", parentId: null, author: authors.arif, body: "Update: just used this framing to help my roommate. He got it in 5 minutes. Wild.", createdAt: daysAgo(0), upvotes: 18, downvotes: 0 },
  { id: "c33", postId: "p1", parentId: "c32", author: authors.mira, body: "The pipeline works 🔁", createdAt: daysAgo(0), upvotes: 6, downvotes: 0 },

  // p1 — long body + admin note
  { id: "c34", postId: "p1", parentId: null, author: authors.admin, body: "Pinning this thread to the course resources for the term — it's one of the cleanest student-written explanations we've seen.\n\nIf anyone wants to write more like this, drop a note in the announcements channel. We'll feature good ones here.", createdAt: daysAgo(0), upvotes: 41, downvotes: 0 },
  { id: "c35", postId: "p1", parentId: "c34", author: authors.arif, body: "Wait that's wild, thank you!", createdAt: daysAgo(0), upvotes: 12, downvotes: 0 },
  { id: "c36", postId: "p1", parentId: "c34", author: authors.nabila, body: "Glad y'all are doing this. Student writing >>> textbook writing for this kind of stuff.", createdAt: daysAgo(0), upvotes: 8, downvotes: 0 },


  // p2
  { id: "c5", postId: "p2", parentId: null, author: authors.nabila, body: "Will the practice midterm be released?", createdAt: daysAgo(0), upvotes: 9, downvotes: 0 },
  { id: "c6", postId: "p2", parentId: "c5", author: authors.tanvir, body: "Yes, by tomorrow evening.", createdAt: daysAgo(0), upvotes: 14, downvotes: 0 },

  // p3
  { id: "c7", postId: "p3", parentId: null, author: authors.sajid, body: "The 'box that holds an address' framing finally did it for me.", createdAt: daysAgo(4), upvotes: 8, downvotes: 0 },
  { id: "c8", postId: "p3", parentId: null, author: authors.nabila, body: "What about pointer to pointer? My brain melts.", createdAt: daysAgo(3), upvotes: 4, downvotes: 0 },
  { id: "c9", postId: "p3", parentId: "c8", author: authors.mira, body: "Same idea — a box that holds the address of another box that holds an address. Just one more layer.", createdAt: daysAgo(3), upvotes: 6, downvotes: 0 },

  // p4
  { id: "c10", postId: "p4", parentId: null, author: authors.arif, body: "30 minutes for code tracing is tight. Time yourself.", createdAt: daysAgo(0), upvotes: 7, downvotes: 0 },

  // p5
  { id: "c11", postId: "p5", parentId: null, author: authors.arif, body: "#3 cost me marks last lab. Hard lesson.", createdAt: daysAgo(2), upvotes: 5, downvotes: 0 },
  { id: "c12", postId: "p5", parentId: null, author: authors.nabila, body: "Could you do a follow-up on tail recursion?", createdAt: daysAgo(2), upvotes: 3, downvotes: 0 },

  // p6
  { id: "c13", postId: "p6", parentId: null, author: authors.mira, body: "Bookmarked. The Venn line is so true.", createdAt: daysAgo(3), upvotes: 6, downvotes: 0 },
  { id: "c14", postId: "p6", parentId: null, author: authors.farhan, body: "Good summary. Don't forget CROSS JOIN exists.", createdAt: daysAgo(3), upvotes: 9, downvotes: 0 },

  // p7
  { id: "c15", postId: "p7", parentId: null, author: authors.sajid, body: "Where exactly in the drive? Folder name?", createdAt: daysAgo(6), upvotes: 2, downvotes: 0 },

  // q-a1 (Quatro announcement comments)
  { id: "c37", postId: "q-a1", parentId: null, author: authors.atika, body: "Thanks Sneho! I'll check it before finalizing the index script.", createdAt: daysAgo(1), upvotes: 4, downvotes: 0 },
  { id: "c38", postId: "q-a1", parentId: "c37", author: authors.sneho, body: "Great, make sure to look at page 3 specifically for the composite key definitions.", createdAt: daysAgo(1), upvotes: 2, downvotes: 0 },
  { id: "c39", postId: "q-a1", parentId: null, author: authors.sadia, body: "Already reviewed it, looks solid. Nahin, have you checked the composite keys index scans?", createdAt: daysAgo(1), upvotes: 3, downvotes: 0 },
  { id: "c40", postId: "q-a1", parentId: "c39", author: authors.nahin, body: "Yes, just ran the test. The scan times look much better now.", createdAt: daysAgo(0), upvotes: 2, downvotes: 0 },

  // bb-a1 (Binary Bosses announcement comments)
  { id: "c41", postId: "bb-a1", parentId: null, author: authors.mira, body: "Will Shoib Sir ask recursive tree tracing questions during the evaluation?", createdAt: daysAgo(1), upvotes: 5, downvotes: 0 },
  { id: "c42", postId: "bb-a1", parentId: "c41", author: authors.sajid, body: "Most likely, he mentioned it in the previous lab class. Better brush up on pre/post order traversals.", createdAt: daysAgo(1), upvotes: 4, downvotes: 0 },
  { id: "c43", postId: "bb-a1", parentId: "c42", author: authors.arif, body: "Yes, and make sure we don't have any memory leaks or buffer overflows in the tree code.", createdAt: daysAgo(1), upvotes: 3, downvotes: 0 },
  { id: "c44", postId: "bb-a1", parentId: "c43", author: authors.mira, body: "Okay, I'll test the tabular console stdout report output formatting tonight. Sajid, can you check your tree traversal stack overflow fix again?", createdAt: daysAgo(0), upvotes: 2, downvotes: 0 },
  { id: "c45", postId: "bb-a1", parentId: "c44", author: authors.sajid, body: "Sure, I fixed the stack overflow bug by using an iterative stack approach for deeper trees.", createdAt: daysAgo(0), upvotes: 3, downvotes: 0 },
];

// Mutable in-memory ID counter
let nextPostId = blogPosts.length + 1;
let nextCommentId = comments.length + 1;

export function makePostId() {
  return `p${nextPostId++}`;
}
export function makeCommentId() {
  return `c${nextCommentId++}`;
}

// ---------------- LOCAL STORAGE SYNC & MODERATION ACTIONS ----------------
const BLOG_STORAGE_KEY = "disciplan:blogs:db";
const COMMENTS_STORAGE_KEY = "disciplan:comments:db";

export function saveBlogsToStorage() {
  if (typeof window !== "undefined") {
    localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(blogPosts));
  }
}

export function saveCommentsToStorage() {
  if (typeof window !== "undefined") {
    localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(comments));
  }
}

export function deleteBlogPost(id: string): boolean {
  const idx = blogPosts.findIndex(p => p.id === id);
  if (idx !== -1) {
    blogPosts.splice(idx, 1);
    saveBlogsToStorage();
    
    // Clean up related comments
    const remainingComments = comments.filter(c => c.postId !== id);
    comments.length = 0;
    remainingComments.forEach(c => comments.push(c));
    saveCommentsToStorage();
    return true;
  }
  return false;
}

export function deleteComment(id: string): boolean {
  const comment = comments.find(c => c.id === id);
  if (comment) {
    comment.body = "This comment has been removed for violating community guidelines.";
    comment.author = { name: "[removed]", initials: "-", role: "student" };
    saveCommentsToStorage();
    return true;
  }
  return false;
}

if (typeof window !== "undefined") {
  try {
    const savedBlogs = localStorage.getItem(BLOG_STORAGE_KEY);
    if (savedBlogs) {
      const parsed = JSON.parse(savedBlogs);
      blogPosts.length = 0;
      parsed.forEach((p: any) => blogPosts.push({ ...p, createdAt: new Date(p.createdAt) }));
      nextPostId = Math.max(...blogPosts.map(p => parseInt(p.id.replace("p", "")) || 0)) + 1;
    }
    
    // Ensure we have at least one reported blog post for demo purposes
    if (!blogPosts.some(p => p.reported)) {
      const target = blogPosts.find(p => p.id === "p1") || blogPosts[0];
      if (target) {
        target.reported = true;
        target.reportReason = "harassment";
        target.reportDetails = "Targeted bullying/harassment directed at students in the comment thread.";
        saveBlogsToStorage();
      }
    }

    const savedComments = localStorage.getItem(COMMENTS_STORAGE_KEY);
    if (savedComments) {
      const parsed = JSON.parse(savedComments);
      comments.length = 0;
      parsed.forEach((c: any) => comments.push({ ...c, createdAt: new Date(c.createdAt) }));
      nextCommentId = Math.max(...comments.map(c => parseInt(c.id.replace("c", "")) || 0)) + 1;
    }

    // Ensure we have at least one reported comment for demo purposes
    if (!comments.some(c => c.reported)) {
      comments.push({
        id: "c-reported-demo",
        postId: "p1",
        parentId: null,
        author: { name: "Sadia Rahman", initials: "SR", role: "student" },
        body: "This comment contains inappropriate language and spam advertisement link: buy-cheap-essays-online.com!",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
        upvotes: 0,
        downvotes: 4,
        reported: true,
        reportReason: "spam",
        reportDetails: "Promoting spam and commercial essay-writing websites."
      });
      saveCommentsToStorage();
    }
  } catch (e) {
    console.error("Failed to load blogs from storage", e);
  }
}
