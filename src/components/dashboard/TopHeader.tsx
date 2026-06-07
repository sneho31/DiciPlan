import { Bell, GraduationCap, Users, Info, Check, RefreshCw, Trophy, Settings, LogOut, Crown, BookOpen } from "lucide-react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNotifications } from "@/hooks/useNotifications";
import { useUserStats, getPhotoClass, PHOTO_PRESETS } from "@/hooks/useUserStats";
import { useState, useMemo, useEffect } from "react";
import { cn } from "@/lib/utils";
import { setMe } from "@/lib/blog";

const nav: { label: string; to: string }[] = [
  { label: "Dashboard", to: "/app" },
  { label: "Courses", to: "/courses" },
  { label: "Teams", to: "/teams" },
  { label: "Blogs", to: "/blogs" },
];

export function TopHeader({ onMenu }: { onMenu?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location?.pathname }) || "";
  const location = useRouterState({ select: (s) => s.location });
  const searchView = (location?.search as any)?.view || "overview";

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    resetNotifications,
  } = useNotifications();

  const {
    profile,
    todayLeaderboard,
    allTimeLeaderboard,
    logout,
    getInitials,
  } = useUserStats();

  useEffect(() => {
    if (profile) {
      if (profile.role === "admin") {
        setMe({
          name: "DiciPlan",
          initials: "DP",
          role: "admin",
        });
      } else {
        setMe({
          name: profile.name || "Arif Khan",
          initials: profile.name
            ? profile.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()
            : "AK",
          role: profile.role || "student",
        });
      }
    }
  }, [profile]);

  const filteredNav = useMemo(() => {
    if (profile.role === "admin") {
      return [
        { label: "Overview", to: "/app", search: { view: "overview" } },
        { label: "Courses", to: "/app", search: { view: "courses" } },
        { label: "Sections", to: "/app", search: { view: "sections" } },
        { label: "Users", to: "/app", search: { view: "faculty" } },
        { label: "Blogs", to: "/blogs" },
        { label: "Moderation", to: "/app", search: { view: "moderation" } },
        { label: "Announcement", to: "/app", search: { view: "system" } },
      ];
    }
    if (profile.role === "faculty") {
      return nav.filter((n) => n.to !== "/teams");
    }
    return nav;
  }, [profile.role]);

  const [leaderboardTab, setLeaderboardTab] = useState<"today" | "alltime">("today");

  const renderAvatar = (photo?: string, name?: string, sizeClass: string = "w-9 h-9 text-xs", borderCls: string = "") => {
    const initials = getInitials();
    const isBase64 = photo && typeof photo === "string" && (photo.startsWith("data:image") || photo.startsWith("http"));
    if (isBase64) {
      return (
        <img
          src={photo}
          alt={name}
          className={cn("rounded-full object-cover shrink-0 select-none", sizeClass, borderCls)}
        />
      );
    }
    const gradient = getPhotoClass(photo);
    return (
      <div className={cn("rounded-full bg-gradient-to-br grid place-items-center text-white font-semibold select-none shrink-0", gradient, sizeClass, borderCls)}>
        {initials}
      </div>
    );
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "academic":
        return <GraduationCap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
      case "teams":
        return <Users className="w-4 h-4 text-sky-600 dark:text-sky-400" />;
      default:
        return <Info className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
    }
  };

  const getCategoryBg = (category: string) => {
    switch (category) {
      case "academic":
        return "bg-emerald-50 dark:bg-emerald-950/40";
      case "teams":
        return "bg-sky-50 dark:bg-sky-950/40";
      default:
        return "bg-amber-50 dark:bg-amber-950/40";
    }
  };

  return (
    <header className="sticky top-0 z-40 h-16 flex items-center justify-between px-4 md:px-6 backdrop-blur-md bg-background/70 border-b border-border">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenu}
          className="md:hidden -ml-1 p-2 rounded-md hover:bg-muted"
          aria-label="Menu"
        >
          <span className="block w-5 h-0.5 bg-foreground mb-1" />
          <span className="block w-5 h-0.5 bg-foreground mb-1" />
          <span className="block w-3 h-0.5 bg-foreground" />
        </button>
        <Link to="/" className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-foreground text-background grid place-items-center font-display font-bold">
            D
          </span>
          <span className="font-display text-lg font-semibold tracking-tight hidden sm:block">
            Disci<span className="text-rose">Plan</span>
          </span>
        </Link>
      </div>

      <nav className="hidden md:flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
        {filteredNav.map((n) => {
          const active = n.to === "/blogs"
            ? pathname.startsWith("/blogs")
            : (profile.role === "admin"
                ? (pathname === "/app" && searchView === (n as any).search?.view)
                : (
                    (n.to === "/app" && n.label === "Dashboard" && pathname === "/app") ||
                    (n.to === "/courses" && pathname.startsWith("/courses")) ||
                    (n.to === "/teams" && pathname.startsWith("/teams"))
                  )
              );
          return (
            <Link
              key={n.label}
              to={n.to}
              search={(n as any).search}
              className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${
                active
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {n.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-2">
        <Popover>
          <PopoverTrigger asChild>
            <button className="relative grid place-items-center w-9 h-9 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer">
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose animate-pulse" />
              )}
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 sm:w-96 p-4 bg-popover/95 backdrop-blur-md border border-border shadow-lg rounded-xl">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm">Notifications</h3>
                {unreadCount > 0 && (
                  <span className="bg-rose text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {unreadCount}
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-xs font-semibold text-rose hover:text-rose/80 transition flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  Mark all as read
                </button>
              )}
            </div>

            <ScrollArea className="max-h-[320px] my-2 pr-1">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground mb-2">
                    <Bell className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-semibold text-foreground">All caught up</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">No notifications right now.</p>
                  <button
                    onClick={resetNotifications}
                    className="mt-3 text-[11px] font-bold text-rose hover:underline transition flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Reset notifications
                  </button>
                </div>
              ) : (
                <div className="space-y-1.5 py-1">
                  {notifications.slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      onClick={() => markAsRead(item.id)}
                      className={`flex gap-3 p-2.5 rounded-lg hover:bg-muted/60 transition cursor-pointer text-left relative group ${
                        !item.read ? "bg-muted/20" : ""
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${getCategoryBg(item.category)}`}>
                        {getCategoryIcon(item.category)}
                      </div>
                      <div className="flex-1 min-w-0 pr-3">
                        <div className="flex items-center justify-between gap-1.5">
                          <p className={`text-xs truncate ${!item.read ? "font-semibold text-foreground" : "font-medium text-muted-foreground"}`}>
                            {item.title}
                          </p>
                          <span className="text-[10px] text-muted-foreground shrink-0">{item.time}</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                      {!item.read && (
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-rose shrink-0" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>

            <div className="pt-2 border-t border-border mt-1">
              <Link
                to="/notifications"
                className="block text-center w-full py-1.5 text-xs font-semibold text-foreground hover:bg-muted rounded-md transition"
              >
                See all notifications
              </Link>
            </div>
          </PopoverContent>
        </Popover>

        <Popover>
          <PopoverTrigger asChild>
            <button className="rounded-full cursor-pointer focus:outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              {renderAvatar(profile.photo, profile.name)}
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 p-5 bg-popover/98 backdrop-blur-md border border-border shadow-xl rounded-2xl flex flex-col gap-4 text-left">
            {/* Header: Basic Details */}
            <div className="flex items-center gap-3.5">
              {renderAvatar(profile.photo, profile.name, "w-12 h-12 text-sm")}
              <div className="min-w-0">
                <h3 className="font-display text-lg font-bold leading-tight text-foreground truncate">{profile.name}</h3>
                <p className="text-xs text-muted-foreground truncate mt-0.5">{profile.email}</p>
                <div className="inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/30 text-amber-700 dark:text-amber-400 text-[10px] font-bold">
                  <Crown className="w-3 h-3 shrink-0" />
                  {profile.tier}
                </div>
              </div>
            </div>

            {/* Points & Progress */}
            <div className="space-y-2 py-2 border-y border-border">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-muted-foreground">Progress to Next Tier</span>
                <span className="font-semibold text-foreground font-display text-sm tabular-nums">
                  {profile.points} / {profile.nextTierPoints} XP
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-rose to-amber-500 rounded-full transition-all duration-500" 
                  style={{ width: `${(profile.points / profile.nextTierPoints) * 100}%` }}
                />
              </div>
              <p className="text-[10px] text-muted-foreground text-right font-medium">
                {profile.nextTierPoints - profile.points} XP until Platinum Planner
              </p>
            </div>

            {/* Leaderboards */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-foreground flex items-center gap-1 uppercase tracking-wider font-display">
                  <Trophy className="w-3.5 h-3.5 text-amber-500" />
                  Leaderboard
                </h4>
                <div className="flex items-center gap-1 bg-muted p-0.5 rounded-full">
                  <button
                    onClick={() => setLeaderboardTab("today")}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-tight transition cursor-pointer ${
                      leaderboardTab === "today" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Today
                  </button>
                  <button
                    onClick={() => setLeaderboardTab("alltime")}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-tight transition cursor-pointer ${
                      leaderboardTab === "alltime" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    All Time
                  </button>
                </div>
              </div>

              {/* Leaderboard entries */}
              <div className="space-y-1.5">
                {(leaderboardTab === "today" ? todayLeaderboard : allTimeLeaderboard).slice(0, 5).map((entry) => (
                  <div
                    key={entry.rank + "-" + entry.name}
                    className={`flex items-center justify-between p-1.5 rounded-xl text-xs transition ${
                      entry.isUser 
                        ? "bg-rose-soft/10 border border-rose/10 font-bold" 
                        : "hover:bg-muted/40 font-medium"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`w-4 text-center text-xs font-extrabold font-display ${
                        entry.rank === 1 ? "text-amber-500 font-black" :
                        entry.rank === 2 ? "text-slate-400" :
                        entry.rank === 3 ? "text-amber-700" : "text-muted-foreground"
                      }`}>
                        #{entry.rank}
                      </span>
                      <span className="truncate text-foreground">{entry.name} {entry.isUser && "(You)"}</span>
                    </div>
                    <span className="text-muted-foreground font-display text-[10px] font-semibold">{entry.points.toLocaleString()} XP</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Navigation & Settings */}
            <div className="flex items-center justify-between pt-3 border-t border-border mt-0.5">
              <Link
                to="/settings"
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted rounded-xl transition"
              >
                <Settings className="w-4 h-4" />
                Settings
              </Link>
              <button
                onClick={logout}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose hover:bg-rose-soft/20 rounded-xl transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Log Out
              </button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </header>
  );
}
