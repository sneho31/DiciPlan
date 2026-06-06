import { useMemo, useState } from "react";
import { CheckCircle2, MessageCircle, PenSquare, TrendingUp, Clock, ChevronUp, X, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { forumThreadsFor, addForumThread, type ForumTag } from "@/data/mockForum";
import { relativeTime, ME } from "@/lib/blog";
import { cn } from "@/lib/utils";
import { CommentThread } from "@/components/blogs/CommentThread";

const TAG_STYLES: Record<ForumTag, string> = {
  Doubt: "bg-amber-100 text-amber-700",
  Advice: "bg-sky-100 text-sky-700",
  Resource: "bg-emerald-100 text-emerald-700",
  Discussion: "bg-violet-100 text-violet-700",
};

const FILTERS: Array<"All" | ForumTag> = ["All", "Doubt", "Advice", "Resource", "Discussion"];
const FILTER_LABEL: Record<"All" | ForumTag, string> = {
  All: "All",
  Doubt: "Doubts",
  Advice: "Advice",
  Resource: "Resources",
  Discussion: "Discussion",
};

const ROLE_DOT: Record<"student" | "cr" | "faculty", string> = {
  student: "bg-[#a8c0a0]",
  cr: "bg-sky-500",
  faculty: "bg-amber-500",
};

export function CourseForumPanel({ code }: { code: string }) {
  const all = forumThreadsFor(code);
  const [filter, setFilter] = useState<"All" | ForumTag>("All");
  const [sort, setSort] = useState<"Recent" | "Top">("Recent");
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [userVotes, setUserVotes] = useState<Record<string, boolean>>({});
  const [force, setForce] = useState(0);

  // Form states for creating a new question (inline composer)
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [newTag, setNewTag] = useState<ForumTag>("Doubt");
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);

  const threads = useMemo(() => {
    const filtered = filter === "All" ? all : all.filter((t) => t.tag === filter);
    return [...filtered].sort((a, b) =>
      sort === "Recent"
        ? b.lastActivity.getTime() - a.lastActivity.getTime()
        : b.upvotes - a.upvotes,
    );
  }, [all, filter, sort, force]);

  const handleVote = (threadId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const thread = all.find((t) => t.id === threadId);
    if (!thread) return;

    if (userVotes[threadId]) {
      thread.upvotes = Math.max(0, thread.upvotes - 1);
      setUserVotes((prev) => ({ ...prev, [threadId]: false }));
    } else {
      thread.upvotes += 1;
      setUserVotes((prev) => ({ ...prev, [threadId]: true }));
    }
    setForce((f) => f + 1);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setUploadedImages((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveImage = (index: number) => {
    setUploadedImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;

    const newThread = addForumThread(
      code,
      newTitle.trim(),
      newBody.trim(),
      newTag,
      {
        name: ME.name,
        initials: ME.initials,
        role: ME.role === "admin" ? "student" : (ME.role as "student" | "faculty"),
      },
      uploadedImages.length > 0 ? uploadedImages : undefined
    );

    setNewTitle("");
    setNewBody("");
    setNewTag("Doubt");
    setUploadedImages([]);
    setIsComposerOpen(false);
    setSelectedThreadId(newThread.id);
    setForce((f) => f + 1);
    toast.success("Question posted successfully!");
  };

  const selectedThread = all.find((t) => t.id === selectedThreadId);

  return (
    <div className={cn("grid gap-6 transition-all duration-300", selectedThreadId ? "grid-cols-1 lg:grid-cols-12" : "grid-cols-1")}>
      {/* Thread List Section */}
      <section className={cn(
        "rounded-[1.5rem] border border-[#dce5d4] bg-white p-6 shadow-[0_8px_24px_-16px_rgba(125,155,118,0.35)] transition-all flex flex-col",
        selectedThreadId ? "lg:col-span-5 h-[750px]" : "w-full"
      )}>
        <header className="flex items-start justify-between gap-3 flex-wrap mb-4 shrink-0">
          <div>
            <h2 className="font-display text-2xl tracking-tight text-slate-800">Forum</h2>
            <p className="text-xs text-slate-500 mt-0.5">Ask doubts, share advice — keep it casual.</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-full border border-[#dce5d4] p-0.5 bg-[#faf8f3]">
              {(["Recent", "Top"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setSort(s)}
                  className={cn(
                    "inline-flex items-center gap-1 px-2.5 h-7 rounded-full text-[11px] font-semibold transition",
                    sort === s ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700",
                  )}
                >
                  {s === "Recent" ? <Clock className="w-3 h-3" /> : <TrendingUp className="w-3 h-3" />}
                  {s}
                </button>
              ))}
            </div>
            
            <button
              onClick={() => setIsComposerOpen((prev) => !prev)}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 h-8 rounded-full text-xs font-medium transition cursor-pointer",
                isComposerOpen
                  ? "bg-slate-200 text-slate-800 hover:bg-slate-300"
                  : "bg-[#7d9b76] text-white hover:bg-[#6b8865] animate-pulse-subtle"
              )}
            >
              <PenSquare className="w-3.5 h-3.5" />
              {isComposerOpen ? "Cancel" : "Ask"}
            </button>
          </div>
        </header>

        {/* Inline Question Composer */}
        <AnimatePresence>
          {isComposerOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: "auto", marginBottom: 16 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="overflow-hidden shrink-0"
            >
              <form
                onSubmit={handleAskSubmit}
                className="p-4 rounded-2xl border border-[#dce5d4] bg-[#faf8f3] space-y-3 shadow-inner"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-slate-800">New Question</h3>
                  <div className="flex gap-1">
                    {(["Doubt", "Advice", "Resource", "Discussion"] as ForumTag[]).map((tagOption) => (
                      <button
                        key={tagOption}
                        type="button"
                        onClick={() => setNewTag(tagOption)}
                        className={cn(
                          "px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider transition border cursor-pointer",
                          newTag === tagOption
                            ? cn(TAG_STYLES[tagOption], "border-transparent")
                            : "bg-white text-slate-500 border-[#dce5d4] hover:border-slate-400"
                        )}
                      >
                        {tagOption}
                      </button>
                    ))}
                  </div>
                </div>

                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Title: What is your question about?"
                  className="w-full h-9 px-3 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white"
                />

                <textarea
                  required
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  placeholder="Explain your doubt, share your notes, or write your discussion post here..."
                  rows={4}
                  className="w-full p-3 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white resize-none"
                />

                {/* Photo Previews */}
                {uploadedImages.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {uploadedImages.map((img, index) => (
                      <div key={index} className="relative w-12 h-12 rounded-lg overflow-hidden border border-slate-200 group">
                        <img src={img} alt="Upload preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(index)}
                          className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition text-white"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between pt-1">
                  {/* Photo Upload Trigger */}
                  <div>
                    <input
                      type="file"
                      id="forum-photo-upload"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={handleImageUpload}
                    />
                    <label
                      htmlFor="forum-photo-upload"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold text-slate-600 bg-white border border-[#dce5d4] hover:bg-slate-50 hover:text-slate-800 transition cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-[#7d9b76]" />
                      Add Photos
                    </label>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsComposerOpen(false);
                        setNewTitle("");
                        setNewBody("");
                        setUploadedImages([]);
                      }}
                      className="px-3 py-1.5 text-[11px] font-semibold text-slate-500 hover:text-slate-700 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 text-[11px] font-semibold bg-[#7d9b76] text-white rounded-full hover:bg-[#6b8865] transition cursor-pointer"
                    >
                      Post Question
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-1.5 flex-wrap mb-4 shrink-0">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-2.5 h-7 rounded-full text-[11px] font-semibold transition border",
                filter === f
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-600 border-[#dce5d4] hover:border-slate-400",
              )}
            >
              {FILTER_LABEL[f]}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar">
          {threads.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-500">No questions yet — ask the first one.</p>
            </div>
          ) : (
            <ul className="divide-y divide-[#dce5d4]">
              {threads.map((t) => (
                <li
                  key={t.id}
                  onClick={() => setSelectedThreadId(t.id)}
                  className={cn(
                    "flex items-start gap-3 py-3.5 cursor-pointer group/row transition-all border-b border-[#dce5d4] last:border-b-0",
                    selectedThreadId === t.id && "bg-[#7d9b76]/5 px-3 rounded-xl -mx-3 my-0.5 border-b-transparent"
                  )}
                >
                  {/* Vote column */}
                  <div className="relative shrink-0 w-10 flex flex-col items-center pt-0.5">
                    <button
                      onClick={(e) => handleVote(t.id, e)}
                      className={cn(
                        "grid place-items-center w-6 h-6 rounded-md transition hover:bg-slate-100",
                        userVotes[t.id] ? "text-rose-600 bg-rose-50" : "text-slate-400 hover:text-slate-600"
                      )}
                      aria-label="Upvote"
                    >
                      <ChevronUp className={cn("w-4 h-4 transition-transform", userVotes[t.id] && "scale-120 font-black fill-current")} />
                    </button>
                    <span className={cn(
                      "text-xs font-bold tabular-nums leading-tight mt-0.5 transition-colors",
                      userVotes[t.id] ? "text-rose-600" : "text-slate-700"
                    )}>
                      {t.upvotes}
                    </span>
                    {t.resolved && (
                      <span
                        className="absolute -top-1 -right-1 grid place-items-center w-4 h-4 rounded-full bg-emerald-500 text-white"
                        title="Resolved"
                      >
                        <CheckCircle2 className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </div>

                  {/* Body */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={cn(
                          "text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded shrink-0",
                          TAG_STYLES[t.tag],
                        )}
                      >
                        {t.tag}
                      </span>
                      <p className="text-sm font-semibold text-slate-800 group-hover/row:text-[#7d9b76] group-hover/row:underline truncate">
                        {t.title}
                      </p>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-1">{t.body}</p>
                    <div className="mt-1.5 flex items-center gap-2 text-[10px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <span
                          className={cn(
                            "grid place-items-center w-4.5 h-4.5 rounded-full text-white text-[8px] font-bold",
                            ROLE_DOT[t.author.role],
                          )}
                        >
                          {t.author.initials}
                        </span>
                        <span className="font-medium text-slate-600 truncate max-w-[80px]">{t.author.name}</span>
                      </span>
                      <span>·</span>
                      <span>{relativeTime(t.lastActivity)}</span>
                    </div>
                  </div>

                  {/* Replies count / button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedThreadId(t.id);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#7d9b76] shrink-0 pt-1 transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#7d9b76]" />
                    {t.replies}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

      </section>

      {/* Expanded Thread Details Section */}
      {selectedThread && (
        <motion.section
          key={selectedThread.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="lg:col-span-7 rounded-[1.5rem] border border-[#dce5d4] bg-white p-6 shadow-[0_8px_24px_-16px_rgba(125,155,118,0.35)] flex flex-col h-[750px] min-w-0"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4 border-b border-[#dce5d4] pb-3 shrink-0">
            <div className="flex items-center gap-2">
              <span className={cn("text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded", TAG_STYLES[selectedThread.tag])}>
                {selectedThread.tag}
              </span>
              {selectedThread.resolved && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3 h-3" /> Resolved
                </span>
              )}
            </div>
            <button
              onClick={() => setSelectedThreadId(null)}
              className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 transition"
              aria-label="Close thread details"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Details Scroll Container */}
          <div className="flex-1 overflow-y-auto no-scrollbar space-y-6 pr-1">
            <div>
              <div className="flex items-start gap-4">
                {/* Vote box in detail view */}
                <button
                  onClick={(e) => handleVote(selectedThread.id, e)}
                  className={cn(
                    "flex flex-col items-center justify-center p-2 rounded-xl border transition shrink-0 min-w-12 h-14",
                    userVotes[selectedThread.id]
                      ? "bg-rose-50 border-rose-200 text-rose-600"
                      : "bg-[#faf8f3] border-[#dce5d4] text-slate-500 hover:border-slate-400 hover:text-slate-700"
                  )}
                  aria-label="Upvote thread"
                >
                  <ChevronUp className={cn("w-5 h-5 transition-transform", userVotes[selectedThread.id] && "scale-110 font-bold fill-current")} />
                  <span className="text-xs font-bold tabular-nums">
                    {selectedThread.upvotes}
                  </span>
                </button>

                <div className="flex-1 min-w-0">
                  <h3 className="font-display text-xl font-bold text-slate-800 leading-tight">
                    {selectedThread.title}
                  </h3>
                  <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <span className={cn("grid place-items-center w-5 h-5 rounded-full text-white text-[9px] font-bold", ROLE_DOT[selectedThread.author.role])}>
                        {selectedThread.author.initials}
                      </span>
                      <span className="font-medium text-slate-600">{selectedThread.author.name}</span>
                    </span>
                    <span>·</span>
                    <span>{relativeTime(selectedThread.lastActivity)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pl-16 text-sm text-slate-600 whitespace-pre-wrap leading-relaxed">
                {selectedThread.body}
              </div>

              {selectedThread.images && selectedThread.images.length > 0 && (
                <div className="mt-4 pl-16 grid grid-cols-2 gap-3">
                  {selectedThread.images.map((img, index) => (
                    <div key={index} className="rounded-xl overflow-hidden border border-[#dce5d4] max-h-64 bg-slate-50 flex items-center justify-center shadow-sm">
                      <img src={img} alt="Post Attachment" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Comments block */}
            <div className="border-t border-[#dce5d4] pt-6">
              <CommentThread postId={selectedThread.id} />
            </div>
          </div>
        </motion.section>
      )}
    </div>
  );
}

