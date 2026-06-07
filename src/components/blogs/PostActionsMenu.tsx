import { useState } from "react";
import { MoreHorizontal, Pin, PinOff, Bookmark, Link2, Flag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteBlogPost, saveBlogsToStorage, type BlogPost } from "@/data/mockBlog";
import { ReportModal } from "./ReportModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUserStats } from "@/hooks/useUserStats";

export function PostActionsMenu({ post, href }: { post: BlogPost; href: string }) {
  const { profile } = useUserStats();
  const isAdmin = post.author.role === "admin";
  const isCurrentUserAdmin = profile.role === "admin";
  const [isReportOpen, setIsReportOpen] = useState(false);

  const handleReportSubmit = (reason: string, details: string) => {
    post.reported = true;
    post.reportReason = reason;
    post.reportDetails = details;
    saveBlogsToStorage();
    toast.success("Post reported. It has been sent to moderation.");
  };

  return (
    <>
      <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Post actions"
        className="h-8 w-8 grid place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition"
      >
        <MoreHorizontal className="w-4 h-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {(profile.role === "admin" || profile.role === "faculty") && (
          (post.isPinned || (post.author.role === "admin" && post.isPinned !== false)) ? (
            <DropdownMenuItem
              onClick={() => {
                post.isPinned = false;
                saveBlogsToStorage();
                toast.success("Post unpinned globally!");
                window.location.reload();
              }}
            >
              <PinOff className="w-4 h-4" />
              Unpin post
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              onClick={() => {
                post.isPinned = true;
                saveBlogsToStorage();
                toast.success("Post pinned globally!");
                window.location.reload();
              }}
            >
              <Pin className="w-4 h-4" />
              Pin post
            </DropdownMenuItem>
          )
        )}
        {!isCurrentUserAdmin && (
          <DropdownMenuItem onClick={() => toast.success("Saved")}>
            <Bookmark className="w-4 h-4" />
            Save
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(window.location.origin + href);
              toast.success("Link copied");
            } catch {
              toast.error("Could not copy link");
            }
          }}
        >
          <Link2 className="w-4 h-4" />
          Copy link
        </DropdownMenuItem>
        {!isCurrentUserAdmin && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => setIsReportOpen(true)}
              className="text-destructive focus:text-destructive"
            >
              <Flag className="w-4 h-4" />
              Report
            </DropdownMenuItem>
          </>
        )}
        {isCurrentUserAdmin && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                if (confirm("Are you sure you want to delete this blog post?")) {
                  deleteBlogPost(post.id);
                  toast.success("Blog post deleted successfully.");
                  window.location.href = "/blogs";
                }
              }}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="w-4 h-4" />
              Delete Post
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>

    <ReportModal
      isOpen={isReportOpen}
      onClose={() => setIsReportOpen(false)}
      onSubmit={handleReportSubmit}
      itemType="post"
    />
    </>
  );
}
