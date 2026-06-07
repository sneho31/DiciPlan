import { useMemo, useState } from "react";
import {
  Bookmark,
  Flag,
  MessageSquare,
  MoreHorizontal,
  Reply,
  Share2,
  ShieldCheck,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  addComment,
  getCommentsTree,
  ME,
  relativeTime,
  score,
  type CommentNode,
  verifyComment,
} from "@/lib/blog";
import { RoleBadge } from "./RoleBadge";
import { VoteBar } from "./VoteBar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUserStats } from "@/hooks/useUserStats";
import { deleteComment, saveCommentsToStorage } from "@/data/mockBlog";
import { ReportModal } from "./ReportModal";

type SortKey = "best" | "top" | "new" | "controversial";

const sortLabel: Record<SortKey, string> = {
  best: "Best",
  top: "Top",
  new: "New",
  controversial: "Controversial",
};

function sortTree(nodes: CommentNode[], sort: SortKey): CommentNode[] {
  const cmp = (a: CommentNode, b: CommentNode) => {
    switch (sort) {
      case "top":
        return b.upvotes - a.upvotes;
      case "new":
        return b.createdAt.getTime() - a.createdAt.getTime();
      case "controversial":
        return Math.min(b.upvotes, b.downvotes) - Math.min(a.upvotes, a.downvotes);
      case "best":
      default:
        return score(b) - score(a);
    }
  };
  return [...nodes]
    .sort(cmp)
    .map((n) => ({ ...n, children: sortTree(n.children, sort) }));
}

function countDescendants(node: CommentNode): number {
  let n = node.children.length;
  for (const c of node.children) n += countDescendants(c);
  return n;
}

export function CommentThread({ postId }: { postId?: string }) {
  const [, force] = useState(0);
  const [composer, setComposer] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);
  const [sort, setSort] = useState<SortKey>("best");

  const tree = useMemo(() => {
    if (!postId) return [];
    return sortTree(getCommentsTree(postId), sort);
  }, [postId, sort, force]);
  const total = useMemo(() => {
    const walk = (nodes: CommentNode[]): number =>
      nodes.reduce((acc, n) => acc + 1 + walk(n.children), 0);
    return walk(tree);
  }, [tree]);

  const submitRoot = () => {
    if (!composer.trim() || !postId) return;
    addComment({ postId, parentId: null, author: ME, body: composer.trim() });
    setComposer("");
    setComposerOpen(false);
    force((n) => n + 1);
  };

  return (
    <section id="comments" className="space-y-4">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <h2 className="font-display text-xl font-semibold tracking-tight">
          {total} {total === 1 ? "Comment" : "Comments"}
        </h2>
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-full text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition">
            Sort by: <span className="text-foreground font-semibold">{sortLabel[sort]}</span> ▾
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuRadioGroup value={sort} onValueChange={(v) => setSort(v as SortKey)}>
              <DropdownMenuRadioItem value="best">Best</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="top">Top</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="new">New</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="controversial">Controversial</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Composer */}
      <div className="rounded-2xl border border-border bg-card p-3">
        <textarea
          value={composer}
          onChange={(e) => setComposer(e.target.value)}
          onFocus={() => setComposerOpen(true)}
          placeholder="Add a comment"
          className={`w-full resize-y bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none ${
            composerOpen || composer ? "min-h-[80px]" : "min-h-[40px]"
          }`}
        />
        {(composerOpen || composer) && (
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-border">
            <span className="text-[11px] text-muted-foreground">
              Comment as <span className="font-semibold text-foreground">{ME.name}</span>
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setComposer("");
                  setComposerOpen(false);
                }}
                className="px-3 h-8 rounded-full text-xs text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                Cancel
              </button>
              <button
                onClick={submitRoot}
                disabled={!composer.trim()}
                className="px-3.5 h-8 rounded-full bg-rose-600 text-white text-xs font-semibold disabled:opacity-40 hover:bg-rose-700 transition"
              >
                Comment
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-1">
        {tree.length === 0 ? (
          <div className="py-10 text-center text-muted-foreground">
            <MessageSquare className="w-6 h-6 mx-auto mb-2 opacity-60" />
            <p className="text-sm">No comments yet. Start the discussion.</p>
          </div>
        ) : (
          tree.map((node) => (
            <CommentItem
              key={node.id}
              node={node}
              postId={postId}
              depth={0}
              onChange={() => force((n) => n + 1)}
            />
          ))
        )}
      </div>
    </section>
  );
}

const MAX_INDENT_DEPTH = 6;

function CommentItem({
  node,
  postId,
  depth,
  onChange,
}: {
  node: CommentNode;
  postId?: string;
  depth: number;
  onChange: () => void;
}) {
  const { profile } = useUserStats();
  const [collapsed, setCollapsed] = useState(false);
  const [replying, setReplying] = useState(false);
  const [reply, setReply] = useState("");
  const [isReportOpen, setIsReportOpen] = useState(false);

  const handleReportSubmit = (reason: string, details: string) => {
    node.reported = true;
    node.reportReason = reason;
    node.reportDetails = details;
    saveCommentsToStorage();
    toast.success("Comment reported. It has been sent to moderation.");
    onChange();
  };

  const submitReply = () => {
    if (!reply.trim() || !postId) return;
    addComment({ postId, parentId: node.id, author: ME, body: reply.trim() });
    setReply("");
    setReplying(false);
    onChange();
  };

  const effectiveDepth = Math.min(depth, MAX_INDENT_DEPTH);

  return (
    <div className="py-1.5">
      {/* Header */}
      <button
        onClick={() => collapsed && setCollapsed(false)}
        className="flex items-center gap-2 text-xs w-full text-left"
      >
        {collapsed && (
          <span className="text-muted-foreground font-mono text-[11px]">[+]</span>
        )}
        <span className="grid place-items-center w-6 h-6 rounded-full bg-muted text-[10px] font-semibold text-foreground shrink-0">
          {node.author.initials}
        </span>
        <span className="font-semibold text-foreground inline-flex items-center gap-1.5 flex-wrap">
          {node.author.name}
          <RoleBadge role={node.author.role} name={node.author.name} />
        </span>
        {postId?.startsWith("dbt-") && (node.isVerified || node.author.role === "faculty") && (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-1.5 py-0.5 rounded border border-emerald-200/50 shrink-0">
            <CheckCircle2 className="w-3 h-3" />
            Verified Answer
          </span>
        )}
        <span className="text-muted-foreground">· {relativeTime(node.createdAt)}</span>
        {collapsed && node.children.length > 0 && (
          <span className="text-muted-foreground">
            · {countDescendants(node)} {countDescendants(node) === 1 ? "reply" : "replies"}
          </span>
        )}
      </button>

      {!collapsed && (
        <div className="flex mt-1">
          {/* Collapsible rail */}
          <button
            onClick={() => setCollapsed(true)}
            aria-label="Collapse thread"
            className="shrink-0 w-6 flex justify-center group"
          >
            <span className="w-px bg-border group-hover:bg-rose-400 transition-colors h-full" />
          </button>

          <div className="flex-1 min-w-0 pl-1">
            <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
              {node.body}
            </p>

            <div className="mt-1.5 flex items-center gap-0.5 text-muted-foreground">
              <VoteBar target={node} variant="inline" />
              <button
                onClick={() => setReplying((r) => !r)}
                className="inline-flex items-center gap-1 px-2 h-7 rounded text-xs font-semibold hover:bg-muted hover:text-foreground"
              >
                <Reply className="w-3.5 h-3.5" />
                Reply
              </button>
              {profile.role === "admin" && node.author.name !== "[removed]" && (
                <button
                  onClick={() => {
                    if (confirm("Are you sure you want to delete this comment?")) {
                      deleteComment(node.id);
                      toast.success("Comment deleted successfully.");
                      onChange();
                    }
                  }}
                  className="inline-flex items-center gap-1 px-2 h-7 rounded text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              )}
              {profile.role !== "admin" && node.author.name !== "[removed]" && (
                <button
                  onClick={() => setIsReportOpen(true)}
                  className="inline-flex items-center gap-1 px-2 h-7 rounded text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Report
                </button>
              )}
              {postId?.startsWith("dbt-") &&
                ME.role === "faculty" &&
                node.author.role !== "faculty" &&
                !node.isVerified && (
                  <button
                    onClick={() => {
                      verifyComment(node.id);
                      toast.success("Answer verified");
                      onChange();
                    }}
                    className="inline-flex items-center gap-1 px-2 h-7 rounded text-xs font-semibold text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 transition"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Verify Answer
                  </button>
                )}
            </div>

            {replying && (
              <div className="mt-2 rounded-xl border border-border bg-card p-3">
                <textarea
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder={`Reply to ${node.author.name}…`}
                  className="w-full min-h-[60px] resize-y bg-transparent text-sm focus:outline-none"
                  autoFocus
                />
                <div className="flex justify-end gap-2 mt-1.5">
                  <button
                    onClick={() => {
                      setReplying(false);
                      setReply("");
                    }}
                    className="px-3 h-8 rounded-full text-xs text-muted-foreground hover:text-foreground hover:bg-muted"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={submitReply}
                    disabled={!reply.trim()}
                    className="px-3 h-8 rounded-full bg-rose-600 text-white text-xs font-semibold disabled:opacity-40 hover:bg-rose-700"
                  >
                    Reply
                  </button>
                </div>
              </div>
            )}

            {node.children.length > 0 && (
              <div className={effectiveDepth < MAX_INDENT_DEPTH ? "mt-1" : "mt-1"}>
                {node.children.map((child) => (
                  <CommentItem
                    key={child.id}
                    node={child}
                    postId={postId}
                    depth={depth + 1}
                    onChange={onChange}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      <ReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        onSubmit={handleReportSubmit}
        itemType="comment"
      />
    </div>
  );
}
