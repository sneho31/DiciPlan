import { useState } from "react";
import { ArrowDown, ArrowUp, MessageSquare, Share2 } from "lucide-react";
import { score, vote } from "@/lib/blog";
import { toast } from "sonner";

const TACTILE =
  "bg-gradient-to-b from-card to-muted/60 shadow-sm ring-1 ring-inset ring-white/50 dark:ring-white/5 border border-border transition active:translate-y-px active:shadow-none";

export function VoteBar({
  target,
  commentCount,
  onComment,
  shareUrl,
  size = "sm",
  shareSlot = "inline",
  variant = "pill",
}: {
  target: { upvotes: number; downvotes: number };
  commentCount?: number;
  onComment?: () => void;
  shareUrl?: string;
  size?: "sm" | "md";
  shareSlot?: "inline" | "end";
  /** "pill" = bordered tactile pill (posts). "inline" = flat ghost icon row (comments). */
  variant?: "pill" | "inline";
}) {
  const [my, setMy] = useState<"up" | "down" | null>(null);
  const [, force] = useState(0);

  const click = (dir: "up" | "down") => {
    const next = my === dir ? "clear" : dir;
    const res = vote(target, next, my);
    setMy(res);
    force((n) => n + 1);
  };

  const cls = size === "md" ? "text-sm h-9 px-3" : "text-xs h-8 px-2.5";

  if (variant === "inline") {
    const scoreColor =
      my === "up" ? "text-rose-600" : my === "down" ? "text-sky-600" : "text-foreground";
    return (
      <div className="inline-flex items-center gap-0.5 text-muted-foreground">
        <button
          aria-label="Upvote"
          onClick={() => click("up")}
          className={`h-7 w-7 grid place-items-center rounded hover:bg-rose-50/70 hover:text-rose-600 ${my === "up" ? "text-rose-600" : ""}`}
        >
          <ArrowUp className="w-4 h-4" strokeWidth={2.25} />
        </button>
        <span className={`min-w-[1.5ch] text-center text-xs font-semibold tabular-nums ${scoreColor}`}>
          {score(target)}
        </span>
        <button
          aria-label="Downvote"
          onClick={() => click("down")}
          className={`h-7 w-7 grid place-items-center rounded hover:bg-sky-50/70 hover:text-sky-600 ${my === "down" ? "text-sky-600" : ""}`}
        >
          <ArrowDown className="w-4 h-4" strokeWidth={2.25} />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      <div className={`inline-flex items-center rounded-full ${TACTILE}`}>
        <button
          aria-label="Upvote"
          onClick={() => click("up")}
          className={`${cls} inline-flex items-center gap-1 rounded-l-full hover:bg-rose-50/70 ${
            my === "up" ? "text-rose-600 bg-rose-50" : "text-muted-foreground"
          }`}
        >
          <ArrowUp className="w-4 h-4" strokeWidth={2.25} />
        </button>
        <span
          className={`px-1.5 text-xs font-bold tabular-nums min-w-[2ch] text-center ${
            my === "up" ? "text-rose-600" : my === "down" ? "text-sky-600" : "text-foreground"
          }`}
        >
          {score(target)}
        </span>
        <button
          aria-label="Downvote"
          onClick={() => click("down")}
          className={`${cls} inline-flex items-center gap-1 rounded-r-full hover:bg-sky-50/70 ${
            my === "down" ? "text-sky-600 bg-sky-50" : "text-muted-foreground"
          }`}
        >
          <ArrowDown className="w-4 h-4" strokeWidth={2.25} />
        </button>
      </div>
      {onComment && (
        <button
          onClick={onComment}
          className={`${cls} inline-flex items-center gap-1.5 rounded-full text-muted-foreground hover:text-foreground hover:-translate-y-px ${TACTILE}`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span className="font-semibold">{commentCount ?? 0}</span>
        </button>
      )}
      {shareUrl && shareSlot === "inline" && (
        <ShareButton shareUrl={shareUrl} cls={cls} />
      )}
    </div>
  );
}

export function ShareButton({
  shareUrl,
  cls = "text-xs h-8 px-2.5",
}: {
  shareUrl: string;
  cls?: string;
}) {
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin + shareUrl);
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Could not copy link");
    }
  };
  return (
    <button
      onClick={share}
      className={`${cls} inline-flex items-center gap-1.5 rounded-full text-muted-foreground hover:text-foreground hover:-translate-y-px ${TACTILE}`}
    >
      <Share2 className="w-3.5 h-3.5" />
      Share
    </button>
  );
}
