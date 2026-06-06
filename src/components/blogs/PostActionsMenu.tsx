import { MoreHorizontal, Pin, PinOff, Bookmark, Link2, Flag } from "lucide-react";
import { toast } from "sonner";
import type { BlogPost } from "@/data/mockBlog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function PostActionsMenu({ post, href }: { post: BlogPost; href: string }) {
  const isAdmin = post.author.role === "admin";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Post actions"
        className="h-8 w-8 grid place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition"
      >
        <MoreHorizontal className="w-4 h-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {isAdmin ? (
          <DropdownMenuItem onClick={() => toast.success("Post unpinned")}>
            <PinOff className="w-4 h-4" />
            Unpin post
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem onClick={() => toast.success("Post pinned")}>
            <Pin className="w-4 h-4" />
            Pin post
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={() => toast.success("Saved")}>
          <Bookmark className="w-4 h-4" />
          Save
        </DropdownMenuItem>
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
        {!isAdmin && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => toast.success("Reported. Thanks for flagging.")}
              className="text-destructive focus:text-destructive"
            >
              <Flag className="w-4 h-4" />
              Report
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
