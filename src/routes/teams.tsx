import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import { Search, Plus, X, Users, Crown, CheckSquare, Trash2, MoreHorizontal, AlertTriangle, LogOut, Pin } from "lucide-react";
import { TopHeader } from "@/components/dashboard/TopHeader";
import { MobileTabBar } from "@/components/dashboard/MobileTabBar";
import {
  getTeams,
  addTeam,
  respondToInvitation,
  leaveTeam,
  deleteTeam,
  type Team,
  type TeamMember
} from "@/data/mockTeams";
import { ROUTINE_DATA } from "@/data/mockRoutine";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

import { useUserStats } from "@/hooks/useUserStats";

export const Route = createFileRoute("/teams")({
  head: () => ({
    meta: [
      { title: "DisciPlan — Project Teams" },
      {
        name: "description",
        content: "Collaborate on course final projects, track members, and view active pending task lists.",
      },
    ],
  }),
  component: TeamsPage,
});

const CURRENT_USER_EMAIL = "arif.khan@example.com";
const CURRENT_USER_NAME = "Arif Khan";

function TeamsPage() {
  const { profile } = useUserStats();
  const [searchQuery, setSearchQuery] = useState("");
  const [forceUpdate, setForceUpdate] = useState(0);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [teamToDelete, setTeamToDelete] = useState<Team | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  if (profile.role === "faculty") {
    return (
      <div className="h-screen overflow-hidden flex flex-col bg-background text-foreground animate-in fade-in duration-300">
        <TopHeader />
        <div className="flex-1 flex min-h-0 items-center justify-center p-6 bg-slate-50/10">
          <div className="max-w-md w-full bg-white rounded-3xl border border-[#dce5d4] p-8 text-center space-y-6 shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose mx-auto">
              <Users className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-850">
                Teams Page Restricted
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                The global Teams panel is only accessible to students. 
                As a faculty member, you can manage, overview, and grade project teams directly inside each course's **Section Hub Room**.
              </p>
            </div>
            <div className="pt-2">
              <Link
                to="/courses"
                className="inline-flex items-center justify-center h-10 px-6 rounded-full bg-rose text-white text-xs font-bold hover:bg-rose/90 transition shadow-sm cursor-pointer"
              >
                Go to My Courses
              </Link>
            </div>
          </div>
        </div>
        <MobileTabBar />
      </div>
    );
  }

  // Pin state stored in localStorage
  const [pinnedTeamIds, setPinnedTeamIds] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("disciplan_pinned_teams");
    if (saved) {
      try {
        setPinnedTeamIds(JSON.parse(saved));
      } catch {
        // Fallback
      }
    }
  }, []);

  const togglePinTeam = (teamId: string) => {
    const isPinned = pinnedTeamIds.includes(teamId);
    let next: string[];
    if (isPinned) {
      next = pinnedTeamIds.filter((id) => id !== teamId);
      toast.success("Team unpinned");
    } else {
      next = [...pinnedTeamIds, teamId];
      toast.success("Team pinned to top");
    }
    setPinnedTeamIds(next);
    localStorage.setItem("disciplan_pinned_teams", JSON.stringify(next));
  };

  // Form states for creating a new team
  const [teamName, setTeamName] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [membersInput, setMembersInput] = useState<string[]>([""]);

  // Load raw teams
  const allTeams = useMemo(() => {
    return getTeams();
  }, [forceUpdate]);

  // Filter teams the student is on (either accepted, pending, or leader)
  const userTeams = useMemo(() => {
    const list = allTeams.filter((t) =>
      t.members.some((m) => m.email === CURRENT_USER_EMAIL)
    );

    // Sort by pinned first, then by team name
    return [...list].sort((a, b) => {
      const pinA = pinnedTeamIds.includes(a.id) ? 1 : 0;
      const pinB = pinnedTeamIds.includes(b.id) ? 1 : 0;
      if (pinA !== pinB) return pinB - pinA;
      return a.teamName.localeCompare(b.teamName);
    });
  }, [allTeams, pinnedTeamIds, forceUpdate]);

  // Filtered teams list
  const filteredTeams = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return userTeams.filter(
      (t) =>
        t.teamName.toLowerCase().includes(q) ||
        t.courseCode.toLowerCase().includes(q) ||
        t.courseTitle.toLowerCase().includes(q) ||
        t.leaderName.toLowerCase().includes(q) ||
        t.members.some((m) => m.email.toLowerCase().includes(q) || (m.name && m.name.toLowerCase().includes(q)))
    );
  }, [userTeams, searchQuery]);

  // Project courses list from routine offerings
  const projectCourses = useMemo(() => {
    return ROUTINE_DATA.map((c) => ({
      code: c.course_code,
      title: c.title
    }));
  }, []);

  const handleAddMemberRow = () => {
    setMembersInput((prev) => [...prev, ""]);
  };

  const handleRemoveMemberRow = (index: number) => {
    setMembersInput((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMemberChange = (index: number, value: string) => {
    setMembersInput((prev) => {
      const copy = [...prev];
      copy[index] = value;
      return copy;
    });
  };

  const handleCreateTeamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim() || !courseCode) {
      toast.error("Please fill in all required fields.");
      return;
    }

    const selectedCourse = projectCourses.find((c) => c.code === courseCode);
    const courseTitle = selectedCourse ? selectedCourse.title : "Course Project";

    // Clean emails list
    const invitedEmails = membersInput
      .map((email) => email.trim())
      .filter((email) => email.length > 0 && email !== CURRENT_USER_EMAIL);

    // Save team - Creator is automatically the leader
    addTeam(
      teamName.trim(),
      CURRENT_USER_NAME,
      CURRENT_USER_EMAIL,
      courseCode,
      courseTitle,
      invitedEmails
    );

    // Reset Form
    setTeamName("");
    setCourseCode("");
    setMembersInput([""]);
    setIsCreateModalOpen(false);
    setForceUpdate((f) => f + 1);

    toast.success(`Team "${teamName}" created successfully!`);
  };

  // Invitation Accept/Decline Handlers
  const handleAcceptInvite = (teamId: string) => {
    respondToInvitation(teamId, CURRENT_USER_EMAIL, CURRENT_USER_NAME, "accepted");
    setForceUpdate((f) => f + 1);
    toast.success("Joined project team!");
  };

  const handleDeclineInvite = (teamId: string) => {
    respondToInvitation(teamId, CURRENT_USER_EMAIL, CURRENT_USER_NAME, "rejected");
    setForceUpdate((f) => f + 1);
    toast.error("Declined team invitation.");
  };

  // Leave Team Handler
  const handleLeaveTeamClick = (team: Team) => {
    leaveTeam(team.id, CURRENT_USER_EMAIL);
    setForceUpdate((f) => f + 1);
    toast.success(`You have left Team "${team.teamName}".`);
  };

  // Delete Team Handlers
  const handleDeleteClick = (team: Team) => {
    setTeamToDelete(team);
    setDeleteConfirmText("");
    setIsDeleteConfirmOpen(true);
  };

  const handleConfirmDeleteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamToDelete) return;

    if (deleteConfirmText.trim() !== teamToDelete.teamName) {
      toast.error("Confirmation name does not match.");
      return;
    }

    deleteTeam(teamToDelete.id);
    setIsDeleteConfirmOpen(false);
    setTeamToDelete(null);
    setDeleteConfirmText("");
    setForceUpdate((f) => f + 1);
    toast.success("Team deleted successfully.");
  };

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-background text-foreground">
      <TopHeader />
      <div className="flex-1 flex min-h-0">
        <main className="flex-1 overflow-y-auto no-scrollbar pb-20 md:pb-0">
          <div className="max-w-6xl mx-auto px-5 md:px-8 py-8 space-y-6">
            
            {/* Header section */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground font-bold">
                  Collaboration Hub
                </p>
                <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight mt-2 text-slate-800">
                  Project Teams
                </h1>
                <p className="text-muted-foreground mt-2 max-w-xl">
                  Manage lab project groups, respond to invitations, and sync with teammates.
                </p>
              </div>

              {/* Action Button */}
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#7d9b76] text-white text-xs font-semibold hover:bg-[#6b8865] transition shadow-sm cursor-pointer self-start sm:self-center"
              >
                <Plus className="w-4 h-4" />
                Create New Team
              </button>
            </div>

            {/* Filters Bar */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between py-4 border-y border-[#dce5d4]/40">
              <div className="relative max-w-sm w-full">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search team, course, leader, or member..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-10 pl-10 pr-9 rounded-full border border-[#dce5d4] bg-white text-xs font-semibold placeholder-slate-400 focus:outline-none focus:border-[#7d9b76] focus:ring-1 focus:ring-[#7d9b76] transition shadow-sm"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="text-xs text-muted-foreground font-semibold">
                Your Teams: <span className="text-slate-800 font-bold">{userTeams.length}</span>
              </div>
            </div>

            {/* Teams Cards Grid */}
            {filteredTeams.length === 0 ? (
              <div className="py-20 text-center rounded-[1.25rem] border border-dashed border-[#dce5d4] bg-white shadow-sm">
                <Users className="w-8 h-8 mx-auto text-slate-300 mb-3" />
                <p className="text-sm text-slate-500 font-medium">No project teams match your active lists.</p>
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="mt-3 text-xs font-bold text-[#7d9b76] hover:text-[#6b8865] underline transition-colors cursor-pointer"
                  >
                    Clear search query
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredTeams.map((team) => {
                  const currentUserMember = team.members.find((m) => m.email === CURRENT_USER_EMAIL);
                  const isPending = currentUserMember?.status === "pending";
                  const isLeader = team.leaderEmail === CURRENT_USER_EMAIL;
                  const isPinned = pinnedTeamIds.includes(team.id);

                  return (
                    <Link
                      key={team.id}
                      to="/teams/$teamId"
                      params={{ teamId: team.id }}
                      disabled={isPending}
                      className={cn(
                        "rounded-2xl border bg-white shadow-sm flex flex-col justify-between hover:shadow-md transition duration-300 overflow-hidden relative text-left",
                        isPinned ? "border-[#7d9b76] ring-1 ring-[#7d9b76]/30" : "border-[#dce5d4]",
                        isPending ? "border-amber-300 bg-amber-50/10 cursor-default" : "cursor-pointer hover:border-[#7d9b76]/65"
                      )}
                    >
                      {/* Invitation Banner */}
                      {isPending && (
                        <div className="bg-gradient-to-r from-amber-50 to-amber-100/50 border-b border-amber-200 px-5 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shrink-0">
                          <div className="flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                            <span className="text-[11px] font-bold text-amber-800 leading-tight">
                              You have been invited to join this team.
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleDeclineInvite(team.id);
                              }}
                              className="px-2.5 py-1 text-[10px] font-bold text-slate-500 hover:text-slate-800 border border-slate-300 bg-white hover:bg-slate-50 rounded-full transition cursor-pointer"
                            >
                              Decline
                            </button>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleAcceptInvite(team.id);
                              }}
                              className="px-3 py-1 text-[10px] font-bold text-white bg-amber-500 hover:bg-amber-600 rounded-full transition cursor-pointer"
                            >
                              Join Team
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Main card contents */}
                      <div className="p-6 space-y-4">
                        {/* Course and Team Metadata */}
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <span className="inline-flex items-center px-2 py-0.5 rounded bg-emerald-50 border border-emerald-100 text-[10px] font-bold text-emerald-700 font-mono">
                              {team.courseCode}
                            </span>
                            <h4 className="text-xs text-slate-400 mt-1 font-semibold leading-tight">
                              {team.courseTitle}
                            </h4>
                            <h3 className="font-display text-xl font-bold text-slate-800 tracking-tight mt-1">
                              Team {team.teamName}
                            </h3>
                          </div>

                          {/* 3-Dot Options menu (only if not pending) */}
                          {!isPending && (
                            <div onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
                              <DropdownMenu>
                                <DropdownMenuTrigger className="h-8 w-8 grid place-items-center rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition cursor-pointer focus:outline-none shrink-0">
                                  <MoreHorizontal className="w-4 h-4" />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-44 bg-white border border-[#dce5d4]">
                                  <DropdownMenuItem
                                    onClick={() => togglePinTeam(team.id)}
                                    className="text-xs font-semibold text-slate-700 focus:bg-slate-50 cursor-pointer"
                                  >
                                    <Pin className="w-4 h-4 mr-2 text-[#7d9b76] shrink-0" />
                                    {isPinned ? "Unpin Team" : "Pin Team"}
                                  </DropdownMenuItem>
                                  
                                  {isLeader ? (
                                    <DropdownMenuItem
                                      onClick={() => handleDeleteClick(team)}
                                      className="text-xs font-semibold text-rose-600 focus:text-rose-700 focus:bg-rose-50 cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4 mr-2 shrink-0" />
                                      Delete Team
                                    </DropdownMenuItem>
                                  ) : (
                                    <DropdownMenuItem
                                      onClick={() => handleLeaveTeamClick(team)}
                                      className="text-xs font-semibold text-rose-600 focus:text-rose-700 focus:bg-rose-50 cursor-pointer"
                                    >
                                      <LogOut className="w-4 h-4 mr-2 shrink-0" />
                                      Leave Team
                                    </DropdownMenuItem>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          )}
                        </div>

                        {/* Members list with pending tasks */}
                        <div className="space-y-3 pt-2">
                          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            Team Roster
                          </h4>
                          
                          <div className="space-y-3.5">
                            {team.members.map((member) => {
                              const isMemberLeader = member.email === team.leaderEmail;
                              const isMemberPending = member.status === "pending";

                              return (
                                <div key={member.email} className="space-y-1.5 pl-1">
                                  <div className="flex items-center justify-between gap-4 flex-wrap">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      {isMemberLeader ? (
                                        <>
                                          <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
                                          <span className="text-xs font-bold text-slate-800 truncate">
                                            {member.name || member.email}
                                          </span>
                                          <span className="text-[8px] bg-amber-50 border border-amber-200 text-amber-600 px-1 py-0.25 rounded font-black uppercase tracking-wider shrink-0">
                                            Leader
                                          </span>
                                        </>
                                      ) : (
                                        <>
                                          <span className={cn(
                                            "w-1.5 h-1.5 rounded-full shrink-0",
                                            isMemberPending ? "bg-amber-400" : "bg-slate-300"
                                          )} />
                                          <span className={cn(
                                            "text-xs font-semibold truncate",
                                            isMemberPending ? "text-slate-400 italic" : "text-slate-700"
                                          )}>
                                            {member.name || member.email}
                                          </span>
                                        </>
                                      )}
                                    </div>
                                    
                                    {isMemberPending && (
                                      <span className="text-[8px] bg-slate-100 border border-slate-200 text-slate-500 px-1 py-0.25 rounded font-black uppercase tracking-wider shrink-0">
                                        Invited
                                      </span>
                                    )}
                                  </div>

                                  {/* Pending tasks sub-list (only for accepted members with tasks seeded) */}
                                  {!isMemberPending && member.pendingTasks && member.pendingTasks.length > 0 && (
                                    <ul className="space-y-1 pl-5">
                                      {member.pendingTasks.map((task, idx) => (
                                        <li key={idx} className="flex items-start gap-1.5 text-[11px] text-slate-500 leading-snug">
                                          <CheckSquare className="w-3 h-3 text-[#7d9b76] mt-0.5 shrink-0" />
                                          <span>{task}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Footer progress summary */}
                      <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-semibold mt-auto shrink-0">
                        <span>Members: {team.members.filter(m => m.status === 'accepted').length} joined, {team.members.filter(m => m.status === 'pending').length} pending</span>
                        {isLeader && (
                          <span className="text-amber-600 font-bold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100">
                            Your Team
                          </span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* CREATE TEAM MODAL */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-[#dce5d4] p-6 shadow-2xl w-full max-w-md max-h-[85vh] flex flex-col"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
                <h3 className="font-display text-lg font-bold text-slate-800">
                  Register Course Team
                </h3>
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body / Scrollable Form */}
              <form onSubmit={handleCreateTeamSubmit} className="flex-1 overflow-y-auto no-scrollbar py-4 space-y-4 pr-1">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Team Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Quatro"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-[#faf8f3]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Course Project *
                  </label>
                  <select
                    required
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-[#faf8f3]"
                  >
                    <option value="">-- Choose Course --</option>
                    {projectCourses.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} - {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Info Note about Leader */}
                <div className="p-3.5 rounded-xl bg-[#faf8f3] border border-[#dce5d4] flex items-start gap-2.5 text-[11px] text-slate-600">
                  <Crown className="w-4 h-4 text-amber-500 fill-amber-500 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-bold text-slate-800 block">Leader Assignment</span>
                    You are creating this team. You will be automatically assigned as the **Team Leader** (`{CURRENT_USER_NAME}`).
                  </div>
                </div>

                {/* Other Members dynamic rows */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Invite Teammates by Email
                    </label>
                    <button
                      type="button"
                      onClick={handleAddMemberRow}
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-[#7d9b76] hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Member
                    </button>
                  </div>

                  <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                    {membersInput.map((memberEmail, index) => (
                      <div
                        key={index}
                        className="flex gap-2 items-center bg-[#faf8f3] p-1.5 rounded-lg border border-slate-100"
                      >
                        <input
                          type="email"
                          placeholder="student@example.com"
                          value={memberEmail}
                          onChange={(e) => handleMemberChange(index, e.target.value)}
                          className="flex-1 h-8 px-2.5 rounded-lg border border-[#dce5d4] focus:outline-none focus:ring-1 focus:ring-[#7d9b76] text-xs text-slate-800 bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveMemberRow(index)}
                          className="p-1.5 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Submit button bar */}
                <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(false)}
                    className="px-4 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-full bg-[#7d9b76] text-white text-xs font-semibold hover:bg-[#6b8865] transition cursor-pointer"
                  >
                    Create Team
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DANGER CONFIRM DELETE MODAL */}
      <AnimatePresence>
        {isDeleteConfirmOpen && teamToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-rose-950/20 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-rose-200 p-6 shadow-2xl w-full max-w-sm flex flex-col"
            >
              {/* Modal Header */}
              <div className="flex items-center gap-2 pb-3 border-b border-rose-100 text-rose-600">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h3 className="font-display text-base font-bold">
                  Danger: Delete Team
                </h3>
              </div>

              {/* Modal Body / Scrollable Form */}
              <form onSubmit={handleConfirmDeleteSubmit} className="py-4 space-y-4">
                <div className="text-xs text-slate-600 leading-relaxed">
                  Deleting Team <span className="font-bold text-slate-800">"{teamToDelete.teamName}"</span> will permanently dissolve the team card and cancel all invitations. This action cannot be undone.
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-rose-500 uppercase tracking-wider block">
                    Type <span className="font-mono text-slate-700 bg-slate-100 border border-slate-200 px-1 rounded">{teamToDelete.teamName}</span> to confirm
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={teamToDelete.teamName}
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl border border-rose-200 focus:outline-none focus:ring-1 focus:ring-rose-500 text-xs text-slate-800 bg-rose-50/10 font-bold"
                  />
                </div>

                {/* Submit button bar */}
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsDeleteConfirmOpen(false);
                      setTeamToDelete(null);
                    }}
                    className="px-4 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={deleteConfirmText.trim() !== teamToDelete.teamName}
                    className="px-4 py-1.5 rounded-full bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 disabled:opacity-40 transition cursor-pointer shadow-sm shadow-rose-200"
                  >
                    Delete Permanently
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <MobileTabBar />
    </div>
  );
}
