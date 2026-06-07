import { blogPosts, comments, makeCommentId, makePostId, saveBlogsToStorage, saveCommentsToStorage, type Author, type BlogPost, type Comment } from "@/data/mockBlog";

export function encodeCourseCode(code: string): string {
  return code.replace(/\s+/g, "-");
}
export function decodeCourseCode(slug: string): string {
  return slug.replace(/-/g, " ");
}

export function score(p: { upvotes: number; downvotes: number }): number {
  return p.upvotes - p.downvotes;
}

export function listPostsForCourse(courseCode: string): BlogPost[] {
  return blogPosts
    .filter((p) => p.courseCode === courseCode)
    .sort((a, b) => {
      const aPinned = !!(a.isPinned || a.author.role === "admin");
      const bPinned = !!(b.isPinned || b.author.role === "admin");
      if (aPinned !== bPinned) return aPinned ? -1 : 1;
      if (a.isAdminCurated !== b.isAdminCurated) return a.isAdminCurated ? -1 : 1;
      return score(b) - score(a);
    });
}

export function countPostsForCourse(courseCode: string): number {
  return blogPosts.filter((p) => p.courseCode === courseCode).length;
}

export function latestPostForCourse(courseCode: string): BlogPost | undefined {
  return blogPosts
    .filter((p) => p.courseCode === courseCode)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
}

export function getPost(id: string): BlogPost | undefined {
  return blogPosts.find((p) => p.id === id);
}

export interface CommentNode extends Comment {
  children: CommentNode[];
}

export function getCommentsTree(postId: string): CommentNode[] {
  const flat = comments.filter((c) => c.postId === postId);
  const map = new Map<string, CommentNode>();
  flat.forEach((c) => map.set(c.id, { ...c, children: [] }));
  const roots: CommentNode[] = [];
  flat.forEach((c) => {
    const node = map.get(c.id)!;
    if (c.parentId && map.has(c.parentId)) {
      map.get(c.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  });
  const sortRec = (nodes: CommentNode[]) => {
    nodes.sort((a, b) => score(b) - score(a));
    nodes.forEach((n) => sortRec(n.children));
  };
  sortRec(roots);
  return roots;
}

export function vote(target: { upvotes: number; downvotes: number }, dir: "up" | "down" | "clear", prev: "up" | "down" | null): "up" | "down" | null {
  // adjust counts for previous state
  if (prev === "up") target.upvotes = Math.max(0, target.upvotes - 1);
  if (prev === "down") target.downvotes = Math.max(0, target.downvotes - 1);
  if (dir === "up") {
    target.upvotes += 1;
    return "up";
  }
  if (dir === "down") {
    target.downvotes += 1;
    return "down";
  }
  return null;
}

export function readTimeFromBody(body: string): number {
  const words = body.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

export function addPost(input: {
  courseCode: string;
  title: string;
  body: string;
  tags: string[];
  author: Author;
  isAdminCurated?: boolean;
}): BlogPost {
  const excerpt = input.body.replace(/\s+/g, " ").slice(0, 180);
  const post: BlogPost = {
    id: makePostId(),
    courseCode: input.courseCode,
    title: input.title,
    excerpt: excerpt + (input.body.length > 180 ? "…" : ""),
    body: input.body,
    tags: input.tags,
    readTimeMin: readTimeFromBody(input.body),
    author: input.author,
    createdAt: new Date(),
    upvotes: 0,
    downvotes: 0,
    isAdminCurated: !!input.isAdminCurated,
    commentCount: 0,
    isPinned: false,
  };
  blogPosts.unshift(post);
  saveBlogsToStorage();
  return post;
}

let onCommentAdded: ((postId: string) => void) | null = null;

export function registerOnCommentAdded(cb: (postId: string) => void) {
  onCommentAdded = cb;
}

export function addComment(input: {
  postId: string;
  parentId: string | null;
  author: Author;
  body: string;
}): Comment {
  const c: Comment = {
    id: makeCommentId(),
    postId: input.postId,
    parentId: input.parentId,
    author: input.author,
    body: input.body,
    createdAt: new Date(),
    upvotes: 0,
    downvotes: 0,
  };
  comments.push(c);
  const post = getPost(input.postId);
  if (post) {
    post.commentCount += 1;
    saveBlogsToStorage();
  }
  saveCommentsToStorage();
  if (onCommentAdded) onCommentAdded(input.postId);
  return c;
}

export function relativeTime(date: Date): string {
  const diff = Date.now() - date.getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  const w = Math.floor(d / 7);
  if (w < 5) return `${w}w ago`;
  return date.toLocaleDateString();
}

// Default mock identity for the current user (for creating posts/comments).
export let ME: Author = { name: "Arif Khan", initials: "AK", role: "student" };

export function setMe(newMe: Author) {
  ME = newMe;
}

export function verifyComment(commentId: string) {
  const c = comments.find((comm) => comm.id === commentId);
  if (c) c.isVerified = true;
}
