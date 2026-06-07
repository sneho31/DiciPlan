import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { Clock, MapPin, User, MoreHorizontal, Pin, BellOff, Palette, Check, MessageSquare } from "lucide-react";
import type { CourseOffering } from "@/data/mockRoutine";
import { pendingTasksFor, nextClassLabel } from "@/lib/courseTasks";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { courseKey, useCoursePref, type AccentId } from "@/lib/coursePrefs";
import { encodeCourseCode } from "@/lib/blog";
import { cn } from "@/lib/utils";
import { useUserStats } from "@/hooks/useUserStats";



const ACCENTS: { id: AccentId; label: string; bar: string; text: string; swatch: string }[] = [
  { id: "none", label: "Default", bar: "", text: "text-rose-600", swatch: "bg-slate-200" },
  { id: "rose", label: "Rose", bar: "bg-rose-500", text: "text-rose-600", swatch: "bg-rose-500" },
  { id: "amber", label: "Amber", bar: "bg-amber-500", text: "text-amber-600", swatch: "bg-amber-500" },
  { id: "emerald", label: "Emerald", bar: "bg-emerald-500", text: "text-emerald-600", swatch: "bg-emerald-500" },
  { id: "sky", label: "Sky", bar: "bg-sky-500", text: "text-sky-600", swatch: "bg-sky-500" },
  { id: "violet", label: "Violet", bar: "bg-violet-500", text: "text-violet-600", swatch: "bg-violet-500" },
];

function accentFor(id: AccentId | undefined) {
  return ACCENTS.find((a) => a.id === (id ?? "none")) ?? ACCENTS[0];
}

export function CourseCard({ offering }: { offering: CourseOffering }) {
  const { profile } = useUserStats();
  const isFaculty = profile.role === "faculty";
  const pending = pendingTasksFor(offering.course_code);
  const next = nextClassLabel(offering.days, offering.times);


  const key = courseKey(offering.course_code, offering.section);
  const [pref, setPref] = useCoursePref(key);
  const accent = accentFor(pref.accent);
  const muted = !!pref.muted;
  const pinned = !!pref.pinned;

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -2 }}
      className="group relative rounded-[1.25rem] border border-[#dce5d4] bg-white p-5 shadow-[0_8px_24px_-16px_rgba(125,155,118,0.35)] hover:shadow-[0_16px_36px_-20px_rgba(125,155,118,0.5)] transition-shadow flex flex-col h-full"
    >
      {accent.bar && (
        <div className={cn("absolute inset-y-0 left-0 w-[3px] rounded-l-[1.25rem] z-10", accent.bar)} aria-hidden />
      )}

      {isFaculty ? (
        <Link
          to="/courses/$courseCode/section"
          params={{ courseCode: encodeCourseCode(offering.course_code) }}
          search={{ section: offering.section }}
          aria-label={`Open ${offering.course_code} Section ${offering.section} Hub`}
          className="absolute inset-0 z-10 rounded-[1.25rem] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7d9b76]"
        />
      ) : (
        <Link
          to="/courses/$courseCode"
          params={{ courseCode: encodeCourseCode(offering.course_code) }}
          aria-label={`Open ${offering.course_code} ${offering.title}`}
          className="absolute inset-0 z-10 rounded-[1.25rem] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7d9b76]"
        />
      )}

      <div className={cn("relative z-20 flex-1 flex flex-col justify-between pointer-events-none", muted && "opacity-70")}>
        <div>
          {/* Header */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className={cn("font-mono text-xs font-bold tracking-tight", accent.text)}>
              {offering.course_code}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-900 text-white uppercase tracking-wider">
              Sec {offering.section}
            </span>
            <span className="text-[9px] text-[#7d9b76] font-semibold uppercase tracking-wider">
              {offering.credit} cr
            </span>
            {pinned && <Pin className="w-3 h-3 text-[#7d9b76]" fill="currentColor" />}
            {muted && <BellOff className="w-3 h-3 text-slate-400" />}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  aria-label="Card actions"
                  className="ml-auto relative z-30 grid place-items-center w-7 h-7 rounded-md text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition pointer-events-auto"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem asChild>
                  <Link
                    to="/courses/$courseCode/section"
                    params={{ courseCode: encodeCourseCode(offering.course_code) }}
                    search={{ section: offering.section }}
                    className="flex items-center w-full"
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Go to Section Hub
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setPref({ pinned: !pinned })}>
                  <Pin className="w-4 h-4 mr-2" />
                  {pinned ? "Unpin" : "Pin to top"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setPref({ muted: !muted })}>
                  <BellOff className="w-4 h-4 mr-2" />
                  {muted ? "Unmute notifications" : "Mute notifications"}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <Palette className="w-4 h-4 mr-2" />
                    Accent color
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="w-40">
                    {ACCENTS.map((a) => (
                      <DropdownMenuItem
                        key={a.id}
                        onClick={() => setPref({ accent: a.id })}
                        className="flex items-center gap-2"
                      >
                        <span
                          className={cn(
                            "w-3.5 h-3.5 rounded-full border border-slate-200",
                            a.swatch,
                          )}
                        />
                        <span className="flex-1">{a.label}</span>
                        {pref.accent === a.id || (!pref.accent && a.id === "none") ? (
                          <Check className="w-3.5 h-3.5 text-slate-500" />
                        ) : null}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Title */}
          <h3 className="mt-2 font-display text-xl tracking-tight font-semibold leading-tight text-slate-800 group-hover:text-[#7d9b76] transition-colors">
            {offering.title}
          </h3>

          {/* Faculty Info */}
          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-[#a8c0a0]/15 text-[#7d9b76] text-[9px] font-bold">
              {offering.faculty_initial}
            </span>
            <span className="font-medium text-slate-600 truncate">{offering.faculty_name}</span>
          </div>

          {/* Compact Schedule */}
          <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5 text-[11px]">
            {offering.days.map((day, i) => (
              <div key={i} className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <span className="inline-block px-1.5 py-0.5 rounded bg-[#faf8f3] border border-[#dce5d4]/40 text-[#7d9b76] text-[9px] font-bold uppercase tracking-wider">{day}</span>
                  <span>{offering.times[i]}</span>
                </span>
                <span className="text-slate-400 flex items-center gap-1 font-mono">
                  <MapPin className="w-3 h-3 text-slate-300" />
                  {offering.rooms[i] ?? offering.rooms[0]}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span className="truncate italic">Next: {next}</span>
          <div className="flex items-center gap-2 relative z-30 pointer-events-auto">
            <Link
              to="/courses/$courseCode/section"
              params={{ courseCode: encodeCourseCode(offering.course_code) }}
              search={{ section: offering.section }}
              className="inline-flex items-center px-2 py-0.5 rounded-full border border-[#dce5d4] hover:bg-[#7d9b76] hover:text-white transition bg-[#faf8f3] font-semibold text-[#7d9b76]"
            >
              Go to Section
            </Link>
            <span className="font-semibold text-[#7d9b76] shrink-0 bg-[#faf8f3] border border-[#dce5d4]/60 px-2 py-0.5 rounded-full">
              {pending.length} task{pending.length === 1 ? "" : "s"}
            </span>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
