import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState, useMemo, useEffect, useRef } from "react";
import {
  ArrowLeft,
  Megaphone,
  HelpCircle,
  MessageSquare,
  Send,
  CheckCircle2,
  Plus,
  ShieldCheck,
  X,
  MoreHorizontal,
  Image as ImageIcon
} from "lucide-react";
import { TopHeader } from "@/components/dashboard/TopHeader";
import { MobileTabBar } from "@/components/dashboard/MobileTabBar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ROUTINE_DATA } from "@/data/mockRoutine";
import { decodeCourseCode, encodeCourseCode, setMe } from "@/lib/blog";
import { comments as globalComments } from "@/data/mockBlog";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { CommentThread } from "@/components/blogs/CommentThread";
import { RoleBadge } from "@/components/blogs/RoleBadge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  getAnnouncementsFor,
  addAnnouncement,
  deleteAnnouncement,
  togglePinAnnouncement,
  getDoubtsFor,
  addDoubt,
  getChatMessagesFor,
  sendChatMessage,
  type SectionAnnouncement,
  type SectionDoubt,
  type ChatMessage,
  type SectionUser
} from "@/data/mockSection";

export const Route = createFileRoute("/courses_/$courseCode_/section")({
  loader: ({ params }) => {
    const code = decodeCourseCode(params.courseCode);
    const offering = ROUTINE_DATA.find((c) => c.course_code === code);
    if (!offering) throw notFound();
    return { code, offering };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `DisciPlan — Section Hub — ${loaderData?.code ?? "Course"}` },
    ],
  }),
  component: CourseSectionPage,
});

function CourseSectionPage() {
  const { code, offering } = Route.useLoaderData();
  const [currentUserRole, setCurrentUserRole] = useState<"student" | "faculty">("student");
  const [forceUpdate, setForceUpdate] = useState(0);

  // Define Mock profiles for Arif Khan and course Faculty
  const studentUser: SectionUser = { name: "Arif Khan", role: "student", initials: "AK" };
  const facultyUser: SectionUser = useMemo(() => ({
    name: offering.faculty_name,
    role: "faculty",
    initials: offering.faculty_initial
  }), [offering]);

  const activeUser = currentUserRole === "student" ? studentUser : facultyUser;

  // Sync ME profile for CommentThread
  useEffect(() => {
    setMe({
      name: activeUser.name,
      initials: activeUser.initials,
      role: activeUser.role as "student" | "faculty"
    });
  }, [activeUser]);

  // 1. Announcements state & sorting (pinned first, then chronological)
  const announcements = useMemo(() => {
    const raw = getAnnouncementsFor(code, offering.section);
    return [...raw].sort((a, b) => {
      const pinA = a.pinned ? 1 : 0;
      const pinB = b.pinned ? 1 : 0;
      if (pinA !== pinB) return pinB - pinA;
      return b.createdAt.getTime() - a.createdAt.getTime();
    });
  }, [code, offering.section, forceUpdate]);

  const [selectedAnnId, setSelectedAnnId] = useState<string | null>(null);

  // Reset selected announcement if it no longer exists
  useEffect(() => {
    if (selectedAnnId && !announcements.some((a) => a.id === selectedAnnId)) {
      setSelectedAnnId(null);
    }
  }, [announcements, selectedAnnId]);

  const [isAnnComposerOpen, setIsAnnComposerOpen] = useState(false);
  const [annTitle, setAnnTitle] = useState("");
  const [annContent, setAnnContent] = useState("");
  const [annImages, setAnnImages] = useState<string[]>([]);
  const annFileInputRef = useRef<HTMLInputElement | null>(null);

  // 2. Doubts Q&A state
  const doubts = useMemo(() => {
    return getDoubtsFor(code, offering.section);
  }, [code, offering.section, forceUpdate]);

  const [selectedDoubtId, setSelectedDoubtId] = useState<string | null>(null);

  // Reset selected doubt if it no longer exists
  useEffect(() => {
    if (selectedDoubtId && !doubts.some((d) => d.id === selectedDoubtId)) {
      setSelectedDoubtId(null);
    }
  }, [doubts, selectedDoubtId]);

  const [isDoubtComposerOpen, setIsDoubtComposerOpen] = useState(false);
  const [doubtQuestion, setDoubtQuestion] = useState("");
  const [doubtDesc, setDoubtDesc] = useState("");
  const [doubtImages, setDoubtImages] = useState<string[]>([]);
  const doubtFileInputRef = useRef<HTMLInputElement | null>(null);

  // 3. Chat Room state
  const chatMessages = useMemo(() => {
    return getChatMessagesFor(code, offering.section);
  }, [code, offering.section, forceUpdate]);

  const [chatInputText, setChatInputText] = useState("");
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages]);

  // Handlers for image attachments
  const handleAnnImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      files.forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === "string") {
            setAnnImages((prev) => [...prev, reader.result]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleDoubtImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      files.forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === "string") {
            setDoubtImages((prev) => [...prev, reader.result]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeAnnImage = (idx: number) => {
    setAnnImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const removeDoubtImage = (idx: number) => {
    setDoubtImages((prev) => prev.filter((_, i) => i !== idx));
  };

  // Submit Handlers
  const handleAnnouncementSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;

    const newAnn = addAnnouncement(code, offering.section, annTitle.trim(), annContent.trim(), activeUser, annImages);
    setAnnTitle("");
    setAnnContent("");
    setAnnImages([]);
    setIsAnnComposerOpen(false);
    setSelectedAnnId(newAnn.id);
    setForceUpdate((f) => f + 1);
    toast.success("Announcement posted successfully!");
  };

  const handleDoubtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!doubtQuestion.trim() || !doubtDesc.trim()) return;

    const newDoubt = addDoubt(code, offering.section, doubtQuestion.trim(), doubtDesc.trim(), activeUser, doubtImages);
    setDoubtQuestion("");
    setDoubtDesc("");
    setDoubtImages([]);
    setIsDoubtComposerOpen(false);
    setSelectedDoubtId(newDoubt.id);
    setForceUpdate((f) => f + 1);
    toast.success("Your doubt has been posted!");
  };

  const handleChatSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInputText.trim()) return;

    sendChatMessage(code, offering.section, chatInputText.trim(), activeUser);
    setChatInputText("");
    setForceUpdate((f) => f + 1);
  };

  // Global comments counter helper
  const getCommentsCount = (postId: string) => {
    return globalComments.filter((c) => c.postId === postId).length;
  };

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-background text-foreground">
      <TopHeader />
      <main className="flex-1 overflow-y-auto no-scrollbar pb-20 md:pb-0">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
          
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <Link
                to="/courses/$courseCode"
                params={{ courseCode: encodeCourseCode(offering.course_code) }}
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Course
              </Link>
              <div className="flex items-center gap-2 mt-4 flex-wrap">
                <span className="font-mono text-xs font-bold text-[#7d9b76]">{code}</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-900 text-white uppercase tracking-wider">
                  Section {offering.section}
                </span>
              </div>
              <h1 className="font-display text-3xl font-bold tracking-tight mt-1 text-slate-800">
                Section Hub Room
              </h1>
              <p className="text-xs text-slate-500 mt-1">Instructor: {offering.faculty_name} ({offering.faculty_initial})</p>
            </div>

            {/* Role Switcher */}
            <div className="flex flex-col gap-1 items-start sm:items-end">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                Test Role Switcher
              </span>
              <div className="inline-flex rounded-full border border-[#dce5d4] p-0.5 bg-[#faf8f3] shadow-sm">
                <button
                  onClick={() => {
                    setCurrentUserRole("student");
                    setForceUpdate((f) => f + 1); // trigger state sync for ME
                  }}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer",
                    currentUserRole === "student"
                      ? "bg-[#7d9b76] text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  Student
                </button>
                <button
                  onClick={() => {
                    setCurrentUserRole("faculty");
                    setForceUpdate((f) => f + 1); // trigger state sync for ME
                  }}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer",
                    currentUserRole === "faculty"
                      ? "bg-[#7d9b76] text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  Faculty
                </button>
              </div>
            </div>
          </div>

          {/* Tabs Container */}
          <div className="mt-8">
            <Tabs defaultValue="announcements" className="space-y-5">
              <TabsList className="inline-flex h-9 items-center justify-start rounded-lg border border-[#dce5d4] p-0.5 bg-[#faf8f3] w-auto">
                <TabsTrigger
                  value="announcements"
                  className="inline-flex items-center gap-1.5 px-3 py-1 h-7 rounded-md text-xs font-semibold transition data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm text-slate-500 hover:text-slate-700 cursor-pointer"
                >
                  <Megaphone className="w-3.5 h-3.5" />
                  Announcements
                </TabsTrigger>
                <TabsTrigger
                  value="doubts"
                  className="inline-flex items-center gap-1.5 px-3 py-1 h-7 rounded-md text-xs font-semibold transition data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm text-slate-500 hover:text-slate-700 cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Ask Question
                </TabsTrigger>
                <TabsTrigger
                  value="chat"
                  className="inline-flex items-center gap-1.5 px-3 py-1 h-7 rounded-md text-xs font-semibold transition data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm text-slate-500 hover:text-slate-700 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Chat Room
                </TabsTrigger>
              </TabsList>

              {/* 1. ANNOUNCEMENTS TAB */}
              <TabsContent value="announcements" className="mt-0 focus-visible:outline-none">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* Left Column: Announcements List */}
                  <div className={cn("space-y-4", selectedAnnId ? "lg:col-span-5" : "lg:col-span-12")}>
                    {/* Faculty composer */}
                    {currentUserRole === "faculty" && (
                      <div className="rounded-2xl border border-[#dce5d4] bg-[#faf8f3] p-4 shadow-sm">
                        <button
                          onClick={() => setIsAnnComposerOpen((prev) => !prev)}
                          className="flex items-center justify-between w-full font-display text-sm font-semibold text-slate-800 cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Plus className="w-4 h-4 text-[#7d9b76]" />
                            Create New Announcement
                          </span>
                          <span className="text-xs text-[#7d9b76] hover:underline">
                            {isAnnComposerOpen ? "Close Form" : "Open Form"}
                          </span>
                        </button>

                        <AnimatePresence>
                          {isAnnComposerOpen && (
                            <motion.form
                              onSubmit={handleAnnouncementSubmit}
                              initial={{ opacity: 0, height: 0, marginTop: 0 }}
                              animate={{ opacity: 1, height: "auto", marginTop: 12 }}
                              exit={{ opacity: 0, height: 0, marginTop: 0 }}
                              className="space-y-3 overflow-hidden pt-3 border-t border-slate-200/50"
                            >
                              <input
                                type="text"
                                required
                                placeholder="Announcement Title"
                                value={annTitle}
                                onChange={(e) => setAnnTitle(e.target.value)}
                                className="w-full h-9 px-3 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white"
                              />
                              <textarea
                                required
                                placeholder="Announcement content..."
                                rows={3}
                                value={annContent}
                                onChange={(e) => setAnnContent(e.target.value)}
                                className="w-full p-3 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white resize-none"
                              />
                              
                              {/* Attached Images Preview */}
                              {annImages.length > 0 && (
                                <div className="flex gap-2 flex-wrap py-2">
                                  {annImages.map((img, i) => (
                                    <div key={i} className="relative w-16 h-16 rounded-lg border border-slate-200 overflow-hidden bg-slate-50 shrink-0">
                                      <img src={img} className="w-full h-full object-cover" alt="Preview" />
                                      <button
                                        type="button"
                                        onClick={() => removeAnnImage(i)}
                                        className="absolute top-0.5 right-0.5 w-4 h-4 bg-slate-900/60 hover:bg-slate-900 text-white rounded-full grid place-items-center cursor-pointer"
                                      >
                                        <X className="w-2.5 h-2.5" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}

                              <div className="flex justify-between items-center pt-2">
                                <input
                                  type="file"
                                  ref={annFileInputRef}
                                  onChange={handleAnnImageUpload}
                                  accept="image/*"
                                  multiple
                                  className="hidden"
                                />
                                <button
                                  type="button"
                                  onClick={() => annFileInputRef.current?.click()}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold cursor-pointer transition"
                                >
                                  <ImageIcon className="w-3.5 h-3.5 text-[#7d9b76]" />
                                  Attach Images
                                </button>
                                <button
                                  type="submit"
                                  className="px-4 py-1.5 rounded-full bg-[#7d9b76] text-white text-xs font-semibold hover:bg-[#6b8865] transition cursor-pointer"
                                >
                                  Post Announcement
                                </button>
                              </div>
                            </motion.form>
                          )}
                        </AnimatePresence>
                      </div>
                    )}

                    {/* Announcement Cards List */}
                    {announcements.length === 0 ? (
                      <div className="text-center py-12 bg-white rounded-2xl border border-[#dce5d4] shadow-sm">
                        <p className="text-sm text-slate-500 font-medium">No announcements posted for this section yet.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {announcements.map((a) => {
                          const isSelected = selectedAnnId === a.id;
                          return (
                            <div
                              key={a.id}
                              onClick={() => setSelectedAnnId(a.id)}
                              className={cn(
                                "rounded-2xl border bg-white p-4 shadow-sm hover:border-[#7d9b76]/60 transition cursor-pointer relative group",
                                isSelected ? "border-[#7d9b76] ring-1 ring-[#7d9b76]" : "border-[#dce5d4]"
                              )}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5">
                                  {a.pinned && (
                                    <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200/50">
                                      Pinned
                                    </span>
                                  )}
                                  <span className="text-[10px] text-slate-400">
                                    {relativeTime(a.createdAt)}
                                  </span>
                                </div>

                                {/* 3-Dot menu for faculty */}
                                {currentUserRole === "faculty" && (
                                  <div onClick={(e) => e.stopPropagation()}>
                                    <DropdownMenu>
                                      <DropdownMenuTrigger className="h-6 w-6 grid place-items-center rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition cursor-pointer focus:outline-none">
                                        <MoreHorizontal className="w-3.5 h-3.5" />
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent align="end" className="w-40 bg-white border border-[#dce5d4]">
                                        <DropdownMenuItem
                                          onClick={() => {
                                            togglePinAnnouncement(a.id);
                                            setForceUpdate((f) => f + 1);
                                            toast.success(a.pinned ? "Announcement unpinned" : "Announcement pinned to top");
                                          }}
                                          className="text-xs font-semibold text-slate-700 focus:bg-slate-50 cursor-pointer"
                                        >
                                          <ShieldCheck className="w-4 h-4 mr-2 text-[#7d9b76]" />
                                          {a.pinned ? "Unpin" : "Pin to Top"}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() => {
                                            deleteAnnouncement(a.id);
                                            if (selectedAnnId === a.id) setSelectedAnnId(null);
                                            setForceUpdate((f) => f + 1);
                                            toast.success("Announcement deleted");
                                          }}
                                          className="text-xs font-semibold text-rose-600 focus:text-rose-700 focus:bg-rose-50 cursor-pointer"
                                        >
                                          <X className="w-4 h-4 mr-2" />
                                          Delete
                                        </DropdownMenuItem>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  </div>
                                )}
                              </div>

                              <div className="mt-2">
                                <h4 className="font-display text-sm font-bold text-slate-800 leading-tight">
                                  {a.title}
                                </h4>
                                <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                                  {a.content}
                                </p>
                              </div>

                              <div className="flex items-center justify-between gap-4 mt-3 pt-2.5 border-t border-slate-100/50 text-[10px] text-slate-400">
                                <span className="font-medium text-slate-600 flex items-center gap-1.5">By {a.author.initials} <RoleBadge role={a.author.role} name={a.author.name} /></span>
                                <div className="flex items-center gap-2">
                                  {a.images && a.images.length > 0 && (
                                    <span>{a.images.length} image{a.images.length === 1 ? "" : "s"}</span>
                                  )}
                                  <span>{getCommentsCount(a.id)} comment{getCommentsCount(a.id) === 1 ? "" : "s"}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Right Column: Selected Announcement details & comments */}
                  {selectedAnnId && (
                    <div className="lg:col-span-7 bg-white rounded-2xl border border-[#dce5d4] p-5 md:p-6 shadow-sm space-y-6">
                      {(() => {
                        const ann = announcements.find((a) => a.id === selectedAnnId);
                        if (!ann) return <p className="text-sm text-slate-400 py-6 text-center">Select an announcement to view details.</p>;
                        return (
                          <>
                            {/* Detail header */}
                            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100 flex-wrap">
                              <div className="flex items-center gap-3">
                                <span className="grid place-items-center w-8 h-8 rounded-lg bg-[#a8c0a0]/20 text-[#7d9b76] text-xs font-bold shrink-0">
                                  {ann.author.initials}
                                </span>
                                <div>
                                  <h3 className="text-sm font-bold text-slate-800 leading-tight">
                                    {ann.author.name}
                                  </h3>
                                  <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1 flex-wrap">
                                    <RoleBadge role={ann.author.role} name={ann.author.name} />
                                    <span>· {ann.createdAt.toLocaleString()}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                {ann.pinned && (
                                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200/50">
                                    Pinned
                                  </span>
                                )}
                                <button
                                  onClick={() => setSelectedAnnId(null)}
                                  className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {/* Details Content */}
                            <div>
                              <h2 className="font-display text-xl font-bold text-slate-800 leading-snug">
                                {ann.title}
                              </h2>
                              <p className="text-sm text-slate-600 mt-3 whitespace-pre-wrap leading-relaxed">
                                {ann.content}
                              </p>

                              {/* Attachment Images */}
                              {ann.images && ann.images.length > 0 && (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4">
                                  {ann.images.map((img, i) => (
                                    <div
                                      key={i}
                                      onClick={() => {
                                        const w = window.open();
                                        w?.document.write(`<img src="${img}" style="max-width:100%; max-height:100vh; display:block; margin:auto;" />`);
                                      }}
                                      className="aspect-video rounded-xl border border-slate-100 overflow-hidden cursor-pointer bg-slate-50 aspect-video group"
                                    >
                                      <img src={img} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" alt="Attachment" />
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Embedded Comments Thread */}
                            <div className="pt-6 border-t border-slate-100">
                              <CommentThread postId={ann.id} />
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* 2. ASK QUESTION TAB */}
              <TabsContent value="doubts" className="mt-0 focus-visible:outline-none">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* Left Column: Doubts list */}
                  <div className={cn("space-y-4", selectedDoubtId ? "lg:col-span-5" : "lg:col-span-12")}>
                    {/* Student composer */}
                    {currentUserRole === "student" && (
                      <div className="rounded-2xl border border-[#dce5d4] bg-[#faf8f3] p-4 shadow-sm">
                        <button
                          onClick={() => setIsDoubtComposerOpen((prev) => !prev)}
                          className="flex items-center justify-between w-full font-display text-sm font-semibold text-slate-800 cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Plus className="w-4 h-4 text-[#7d9b76]" />
                            Ask a Doubt / Question
                          </span>
                          <span className="text-xs text-[#7d9b76] hover:underline">
                            {isDoubtComposerOpen ? "Close Form" : "Open Form"}
                          </span>
                        </button>

                        <AnimatePresence>
                          {isDoubtComposerOpen && (
                            <motion.form
                              onSubmit={handleDoubtSubmit}
                              initial={{ opacity: 0, height: 0, marginTop: 0 }}
                              animate={{ opacity: 1, height: "auto", marginTop: 12 }}
                              exit={{ opacity: 0, height: 0, marginTop: 0 }}
                              className="space-y-3 overflow-hidden pt-3 border-t border-slate-200/50"
                            >
                              <input
                                type="text"
                                required
                                placeholder="What is your doubt about? (e.g. Memory leaks in constructor)"
                                value={doubtQuestion}
                                onChange={(e) => setDoubtQuestion(e.target.value)}
                                className="w-full h-9 px-3 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white"
                              />
                              <textarea
                                required
                                placeholder="Explain your question in detail here. What code blocks or edge cases are you struggling with?"
                                rows={3}
                                value={doubtDesc}
                                onChange={(e) => setDoubtDesc(e.target.value)}
                                className="w-full p-3 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white resize-none"
                              />

                              {/* Images Previews */}
                              {doubtImages.length > 0 && (
                                <div className="flex gap-2 flex-wrap py-2">
                                  {doubtImages.map((img, i) => (
                                    <div key={i} className="relative w-16 h-16 rounded-lg border border-slate-200 overflow-hidden bg-slate-50 shrink-0">
                                      <img src={img} className="w-full h-full object-cover" alt="Preview" />
                                      <button
                                        type="button"
                                        onClick={() => removeDoubtImage(i)}
                                        className="absolute top-0.5 right-0.5 w-4 h-4 bg-slate-900/60 hover:bg-slate-900 text-white rounded-full grid place-items-center cursor-pointer"
                                      >
                                        <X className="w-2.5 h-2.5" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}

                              <div className="flex justify-between items-center pt-2">
                                <input
                                  type="file"
                                  ref={doubtFileInputRef}
                                  onChange={handleDoubtImageUpload}
                                  accept="image/*"
                                  multiple
                                  className="hidden"
                                />
                                <button
                                  type="button"
                                  onClick={() => doubtFileInputRef.current?.click()}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold cursor-pointer transition"
                                >
                                  <ImageIcon className="w-3.5 h-3.5 text-[#7d9b76]" />
                                  Attach Images
                                </button>
                                <button
                                  type="submit"
                                  className="px-4 py-1.5 rounded-full bg-[#7d9b76] text-white text-xs font-semibold hover:bg-[#6b8865] transition cursor-pointer"
                                >
                                  Post Question
                                </button>
                              </div>
                            </motion.form>
                          )}
                        </AnimatePresence>
                      </div>
                    )}

                    {/* Doubts list cards */}
                    {doubts.length === 0 ? (
                      <div className="text-center py-12 bg-white rounded-2xl border border-[#dce5d4] shadow-sm">
                        <p className="text-sm text-slate-500 font-medium">No doubts posted for this section yet.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {doubts.map((d) => {
                          const isSelected = selectedDoubtId === d.id;
                          const count = getCommentsCount(d.id);
                          const hasSolved = globalComments.filter(c => c.postId === d.id).some(c => c.isVerified || c.author.role === "faculty");

                          return (
                            <div
                              key={d.id}
                              onClick={() => setSelectedDoubtId(d.id)}
                              className={cn(
                                "rounded-2xl border bg-white p-4 shadow-sm hover:border-[#7d9b76]/60 transition cursor-pointer relative",
                                isSelected ? "border-[#7d9b76] ring-1 ring-[#7d9b76]" : "border-[#dce5d4]"
                              )}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] text-slate-400">
                                  {relativeTime(d.createdAt)}
                                </span>
                                {hasSolved && (
                                  <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/50 uppercase tracking-wider">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                    Solved
                                  </span>
                                )}
                              </div>

                              <div className="mt-2">
                                <h4 className="font-display text-sm font-bold text-slate-800 leading-tight">
                                  {d.question}
                                </h4>
                                <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                                  {d.description}
                                </p>
                              </div>

                              <div className="flex items-center justify-between gap-4 mt-3 pt-2.5 border-t border-slate-100/50 text-[10px] text-slate-400">
                                <span className="font-medium text-slate-600 flex items-center gap-1.5">By {d.author.name} <RoleBadge role={d.author.role} name={d.author.name} /></span>
                                <div className="flex items-center gap-2">
                                  {d.images && d.images.length > 0 && (
                                    <span>{d.images.length} image{d.images.length === 1 ? "" : "s"}</span>
                                  )}
                                  <span>{count} repl{count === 1 ? "y" : "ies"}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Right Column: Selected doubt details and comments tree */}
                  {selectedDoubtId && (
                    <div className="lg:col-span-7 bg-white rounded-2xl border border-[#dce5d4] p-5 md:p-6 shadow-sm space-y-6">
                      {(() => {
                        const doubt = doubts.find((d) => d.id === selectedDoubtId);
                        if (!doubt) return <p className="text-sm text-slate-400 py-6 text-center">Select a doubt to view details.</p>;
                        return (
                          <>
                            {/* Detail header */}
                            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100 flex-wrap">
                              <div className="flex items-center gap-3">
                                <span className="grid place-items-center w-8 h-8 rounded-lg bg-[#7d9b76]/10 text-[#7d9b76] text-xs font-bold shrink-0">
                                  {doubt.author.initials}
                                </span>
                                <div>
                                  <h3 className="text-sm font-bold text-slate-800 leading-tight">
                                    {doubt.author.name}
                                  </h3>
                                  <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1 flex-wrap">
                                    <RoleBadge role={doubt.author.role} name={doubt.author.name} />
                                    <span>· {doubt.createdAt.toLocaleString()}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => setSelectedDoubtId(null)}
                                  className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {/* Details Content */}
                            <div>
                              <h2 className="font-display text-xl font-bold text-slate-800 leading-snug">
                                {doubt.question}
                              </h2>
                              <p className="text-sm text-slate-600 mt-3 whitespace-pre-wrap leading-relaxed">
                                {doubt.description}
                              </p>

                              {/* Attached images grid */}
                              {doubt.images && doubt.images.length > 0 && (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4">
                                  {doubt.images.map((img, i) => (
                                    <div
                                      key={i}
                                      onClick={() => {
                                        const w = window.open();
                                        w?.document.write(`<img src="${img}" style="max-width:100%; max-height:100vh; display:block; margin:auto;" />`);
                                      }}
                                      className="aspect-video rounded-xl border border-slate-100 overflow-hidden cursor-pointer bg-slate-50 aspect-video group"
                                    >
                                      <img src={img} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" alt="Attachment" />
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Q&A Comments Thread */}
                            <div className="pt-6 border-t border-slate-100">
                              <CommentThread postId={doubt.id} />
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* 3. CHAT ROOM TAB */}
              <TabsContent value="chat" className="mt-0 focus-visible:outline-none">
                <div className="rounded-[1.5rem] border border-[#dce5d4] bg-white shadow-sm flex flex-col h-[600px] overflow-hidden">
                  
                  {/* Chat Info Header */}
                  <header className="p-4 border-b border-slate-100 bg-[#faf8f3] flex items-center justify-between shrink-0">
                    <div>
                      <h3 className="font-display text-sm font-bold text-slate-800">Section {offering.section} Group Chat</h3>
                      <p className="text-[10px] text-slate-500 mt-0.5">Faculty, CR, and all students can chat here.</p>
                    </div>
                    <span className="text-[9px] uppercase tracking-widest font-black text-[#7d9b76]">Online</span>
                  </header>

                  {/* Message Logs */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#faf8f3]/25 scrollbar-thin">
                    {chatMessages.length === 0 ? (
                      <p className="text-slate-400 text-xs py-10 text-center">No messages yet. Send a hello!</p>
                    ) : (
                      chatMessages.map((msg) => {
                        const isSelf = msg.author.name === activeUser.name;
                        const isFaculty = msg.author.role === "faculty";
                        return (
                          <div
                            key={msg.id}
                            className={cn(
                              "flex flex-col max-w-[75%] rounded-2xl p-3 shadow-sm",
                              isSelf
                                ? "ml-auto bg-[#7d9b76] text-white rounded-br-none"
                                : isFaculty
                                  ? "bg-amber-50 border border-amber-200 text-slate-800 rounded-bl-none"
                                  : "bg-white border border-[#dce5d4] text-slate-800 rounded-bl-none"
                            )}
                          >
                            <div className="flex items-center gap-1.5 text-[9px] font-bold mb-1 opacity-90 flex-wrap">
                              <span className={isSelf ? "text-white/90" : "text-slate-600"}>
                                {msg.author.name}
                              </span>
                              <RoleBadge role={msg.author.role} name={msg.author.name} />
                            </div>
                            <p className="text-xs leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                            <span className={cn(
                              "text-[8px] mt-1.5 self-end opacity-70",
                              isSelf ? "text-white/80" : "text-slate-400"
                            )}>
                              {msg.createdAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                        );
                      })
                    )}
                    <div ref={chatBottomRef} />
                  </div>

                  {/* Input Form */}
                  <form onSubmit={handleChatSend} className="p-3 border-t border-slate-100 bg-white flex gap-2 items-center shrink-0">
                    <input
                      type="text"
                      required
                      placeholder="Send a chat message to your section..."
                      value={chatInputText}
                      onChange={(e) => setChatInputText(e.target.value)}
                      className="flex-1 h-10 px-4 rounded-full border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-[#faf8f3]"
                    />
                    <button
                      type="submit"
                      className="grid place-items-center w-10 h-10 rounded-full bg-[#7d9b76] text-white hover:bg-[#6b8865] shrink-0 transition shadow-sm cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>
      <MobileTabBar />
    </div>
  );
}

function relativeTime(date: Date): string {
  const diff = Date.now() - date.getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return date.toLocaleDateString();
}
