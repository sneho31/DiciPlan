import { useState, useEffect } from "react";

export interface ProfileData {
  name: string;
  email: string;
  trimester: string;
  tier: string;
  points: number;
  nextTierPoints: number;
  photo: string;
  role: "student" | "faculty" | "admin";
  sections?: string[];
}

export const PHOTO_PRESETS: Record<string, string> = {
  "rose-amber": "from-rose to-amber-500",
  "emerald-teal": "from-emerald-400 to-teal-600",
  "indigo-purple": "from-indigo-500 to-purple-600",
  "sunset-orange": "from-orange-400 to-rose-600",
  "midnight-navy": "from-slate-900 via-slate-800 to-zinc-900",
  "slate-dark": "from-slate-500 to-slate-700",
};

export function getPhotoClass(photo?: string): string {
  if (!photo || typeof photo !== "string") return PHOTO_PRESETS["rose-amber"];
  if (photo.startsWith("data:image") || photo.startsWith("http")) return "";
  return PHOTO_PRESETS[photo] || PHOTO_PRESETS["rose-amber"];
}

export interface UserPreferences {
  theme: "light" | "dark" | "system";
  pushNotifications: boolean;
  emailNotifications: boolean;
  weeklyDigest: boolean;
  calendarSync: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  points: number;
  isUser?: boolean;
}

const DEFAULT_PROFILE: ProfileData = {
  name: "Aria Khan",
  email: "aria.khan@university.edu",
  trimester: "Spring 2026",
  tier: "Gold Strategist",
  points: 2450,
  nextTierPoints: 3000,
  photo: "rose-amber",
  role: "student",
  sections: [],
};

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: "light",
  pushNotifications: true,
  emailNotifications: false,
  weeklyDigest: true,
  calendarSync: true,
};

const TODAY_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, name: "Sarah Connor", points: 290 },
  { rank: 2, name: "Ryan Reynolds", points: 275 },
  { rank: 3, name: "Aria Khan", points: 240, isUser: true },
  { rank: 4, name: "David Miller", points: 210 },
  { rank: 5, name: "Jessica Taylor", points: 195 },
  { rank: 6, name: "Liam Neeson", points: 180 },
  { rank: 7, name: "Emma Watson", points: 165 },
  { rank: 8, name: "Bruce Wayne", points: 150 },
];

const ALL_TIME_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, name: "Alex Mercer", points: 15420 },
  { rank: 2, name: "Jessica Taylor", points: 14100 },
  { rank: 3, name: "Ryan Reynolds", points: 13850 },
  { rank: 4, name: "Sarah Connor", points: 12900 },
  { rank: 5, name: "Aria Khan", points: 12450, isUser: true },
  { rank: 6, name: "David Miller", points: 11800 },
  { rank: 7, name: "Emma Watson", points: 10250 },
  { rank: 8, name: "Clark Kent", points: 9950 },
];

export function useUserStats() {
  const [profile, setProfile] = useState<ProfileData>(() => {
    if (typeof window === "undefined") return DEFAULT_PROFILE;
    try {
      const stored = localStorage.getItem("academic_compass_profile");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (!parsed.photo) {
          parsed.photo = "rose-amber";
        }
        if (!parsed.role) {
          parsed.role = "student";
        }
        if (!parsed.sections) {
          parsed.sections = [];
        }
        return parsed;
      }
      return DEFAULT_PROFILE;
    } catch (e) {
      console.error(e);
      return DEFAULT_PROFILE;
    }
  });

  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    if (typeof window === "undefined") return DEFAULT_PREFERENCES;
    try {
      const stored = localStorage.getItem("academic_compass_preferences");
      return stored ? JSON.parse(stored) : DEFAULT_PREFERENCES;
    } catch (e) {
      console.error(e);
      return DEFAULT_PREFERENCES;
    }
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("academic_compass_profile", JSON.stringify(profile));
      } catch (e) {
        console.error(e);
      }
    }
  }, [profile]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("academic_compass_preferences", JSON.stringify(preferences));
        applyTheme(preferences.theme);
      } catch (e) {
        console.error(e);
      }
    }
  }, [preferences]);

  const applyTheme = (theme: "light" | "dark" | "system") => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  };

  const updateProfile = (fields: Partial<ProfileData>) => {
    setProfile((prev) => ({ ...prev, ...fields }));
  };

  const togglePreference = (key: keyof UserPreferences) => {
    setPreferences((prev) => {
      const next = { ...prev };
      if (typeof next[key] === "boolean") {
        (next[key] as boolean) = !next[key];
      }
      return next;
    });
  };

  const setTheme = (theme: "light" | "dark" | "system") => {
    setPreferences((prev) => ({ ...prev, theme }));
  };

  const resetData = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("academic_compass_profile");
      localStorage.removeItem("academic_compass_preferences");
      localStorage.removeItem("academic_compass_notifications");
      window.location.reload();
    }
  };

  const logout = () => {
    if (typeof window !== "undefined") {
      alert("Simulated logout successful! Redirecting to landing page...");
      window.location.href = "/";
    }
  };

  const getInitials = () => {
    const parts = profile.name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return profile.name.slice(0, 2).toUpperCase();
  };

  return {
    profile,
    preferences,
    todayLeaderboard: TODAY_LEADERBOARD,
    allTimeLeaderboard: ALL_TIME_LEADERBOARD,
    updateProfile,
    togglePreference,
    setTheme,
    resetData,
    logout,
    getInitials,
  };
}
