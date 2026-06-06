import { listPostsForCourse, encodeCourseCode } from "@/lib/blog";
import { BlogPostCard } from "@/components/blogs/BlogPostCard";
import { Link } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";

export function CourseBlogsPanel({ code, initialTopic }: { code: string; initialTopic?: string }) {
  const allPosts = listPostsForCourse(code);
  const filteredPosts = initialTopic
    ? allPosts.filter(
        (p) =>
          p.title.toLowerCase().includes(initialTopic.toLowerCase()) ||
          p.tags.some((tag) => tag.toLowerCase().includes(initialTopic.toLowerCase()) || initialTopic.toLowerCase().includes(tag.toLowerCase()))
      )
    : allPosts;

  const topPosts = initialTopic ? filteredPosts : allPosts.slice(0, 3);
  const slug = encodeCourseCode(code);

  return (
    <section className="rounded-[1.5rem] border border-[#dce5d4] bg-white p-6 shadow-[0_8px_24px_-16px_rgba(125,155,118,0.35)]">
      <header className="flex items-baseline justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl tracking-tight text-slate-800 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#7d9b76]" />
            Blogs
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Top thoughts, lecture summaries, and study guides.</p>
        </div>
        <span className="text-[10px] uppercase tracking-[0.2em] text-[#7d9b76] font-bold">
          {allPosts.length} post{allPosts.length === 1 ? "" : "s"}
        </span>
      </header>

      {topPosts.length === 0 ? (
        <div className="py-12 text-center border border-dashed border-[#dce5d4] rounded-2xl">
          <p className="text-sm text-slate-500">No blog posts yet for this course.</p>
          <Link
            to="/blogs/new"
            search={{ course: code }}
            className="mt-3 inline-flex items-center gap-1.5 px-3.5 h-8 rounded-full border border-[#dce5d4] hover:border-slate-400 text-xs font-semibold text-slate-600 transition cursor-pointer bg-white"
          >
            Create the first post
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="divide-y divide-slate-100">
            {topPosts.map((post) => (
              <BlogPostCard key={post.id} post={post} />
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-center">
            <Link
              to="/blogs/$courseCode"
              params={{ courseCode: slug }}
              className="inline-flex items-center gap-1.5 px-4 h-9 rounded-full bg-[#7d9b76] text-white text-xs font-semibold hover:bg-[#6b8865] transition cursor-pointer"
            >
              See all blog posts →
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
