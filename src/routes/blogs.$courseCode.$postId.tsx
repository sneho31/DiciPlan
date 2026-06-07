import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, PenSquare, Crown, Pin } from "lucide-react";
import { TopHeader } from "@/components/dashboard/TopHeader";
import { MobileTabBar } from "@/components/dashboard/MobileTabBar";
import { AuthorBlock } from "@/components/blogs/AuthorBlock";
import { ShareButton, VoteBar } from "@/components/blogs/VoteBar";
import { PostActionsMenu } from "@/components/blogs/PostActionsMenu";
import { CommentThread } from "@/components/blogs/CommentThread";
import { decodeCourseCode, encodeCourseCode, getPost } from "@/lib/blog";

export const Route = createFileRoute("/blogs/$courseCode/$postId")({
  loader: ({ params }) => {
    const code = decodeCourseCode(params.courseCode);
    const post = getPost(params.postId);
    if (!post || post.courseCode !== code) throw notFound();
    return { post };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.post;
    return {
      meta: [
        { title: p ? `${p.title} — DisciPlan` : "DisciPlan — Post" },
        { name: "description", content: p?.excerpt ?? "Blog post on DisciPlan." },
        { property: "og:title", content: p?.title ?? "DisciPlan — Post" },
        { property: "og:description", content: p?.excerpt ?? "Blog post on DisciPlan." },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="h-screen flex items-center justify-center text-muted-foreground">
      Post not found.
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="h-screen flex items-center justify-center text-muted-foreground">
      Couldn't load post: {String(error)}
    </div>
  ),
  component: PostPage,
});

function PostPage() {
  const { post } = Route.useLoaderData();
  const slug = encodeCourseCode(post.courseCode);
  const href = `/blogs/${slug}/${post.id}`;

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-background text-foreground">
      <TopHeader />
      <main className="flex-1 overflow-y-auto no-scrollbar pb-20 md:pb-0">
        <div className="max-w-3xl mx-auto px-5 md:px-8 py-8 space-y-8">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <Link
              to="/blogs/$courseCode"
              params={{ courseCode: slug }}
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to {post.courseCode}
            </Link>
            <Link
              to="/blogs/new"
              search={{ course: post.courseCode }}
              className="inline-flex items-center gap-2 px-3.5 h-9 rounded-full bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 transition shadow-sm"
            >
              <PenSquare className="w-3.5 h-3.5" />
              New post
            </Link>
          </div>

          <article className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <AuthorBlock
                author={post.author}
                createdAt={post.createdAt}
                courseCode={post.courseCode}
                readTimeMin={post.readTimeMin}
                size="md"
              />
              <PostActionsMenu post={post} href={href} />
            </div>

            <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight leading-tight flex items-center gap-2 flex-wrap">
              {post.title}
              {(post.isPinned || (post.author.role === "admin" && post.isPinned !== false)) && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/30 px-2 py-1 rounded border border-rose-200/50">
                  <Pin className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                  Pinned
                </span>
              )}
              {post.isAdminCurated && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/30 px-2 py-1 rounded border border-amber-200/50">
                  <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  Staff Pick
                </span>
              )}
            </h1>

            <div className="flex flex-wrap gap-1.5">
              {post.tags.map((t: string) => (
                <span
                  key={t}
                  className="px-2 py-0.5 rounded bg-muted text-foreground text-[11px] font-medium"
                >
                  #{t}
                </span>
              ))}
            </div>

            <div className="prose prose-neutral max-w-none dark:prose-invert">
              {/<[a-z][\s\S]*>/i.test(post.body) ? (
                <div 
                  className="rich-content" 
                  dangerouslySetInnerHTML={{ __html: post.body }} 
                />
              ) : (
                <div className="space-y-4">
                  {post.body.split(/\n{2,}/).map((s: string) => s.trim()).filter(Boolean).map((para: string, i: number) => (
                    <p
                      key={i}
                      className="text-[15px] md:text-base text-foreground leading-relaxed whitespace-pre-wrap"
                    >
                      {para}
                    </p>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-border flex items-center justify-between gap-3">
              <VoteBar
                target={post}
                commentCount={post.commentCount}
                shareUrl={href}
                shareSlot="end"
                size="md"
                onComment={() => {
                  document.getElementById("comments")?.scrollIntoView({ behavior: "smooth" });
                }}
              />
              <ShareButton shareUrl={href} cls="text-sm h-9 px-3" />
            </div>
          </article>

          <CommentThread postId={post.id} />
        </div>
      </main>
      <MobileTabBar />
    </div>
  );
}
