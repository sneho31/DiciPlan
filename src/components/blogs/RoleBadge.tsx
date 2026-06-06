import { BadgeCheck, Shield, Crown, Star } from "lucide-react";
import type { AuthorRole } from "@/data/mockBlog";
import { useUserStats } from "@/hooks/useUserStats";

export function RoleBadge({ role, name }: { role: AuthorRole; name?: string }) {
  const { profile } = useUserStats();

  if (role === "faculty") {
    return (
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30">
        <BadgeCheck className="w-3 h-3 text-rose-600 dark:text-rose-400" />
        Faculty
      </span>
    );
  }
  
  if (role === "admin") {
    return (
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border border-border">
        <Shield className="w-3 h-3" />
        Admin
      </span>
    );
  }

  if (role === "student") {
    // Determine student tier
    let tier = "Gold Planner";
    
    // Check if current user
    const isCurrentUser = 
      name === "Arif Khan" || 
      name === "Aria Khan" || 
      name === profile.name || 
      (name && profile.name.toLowerCase().includes(name.toLowerCase())) ||
      (name && name.toLowerCase().includes(profile.name.toLowerCase()));

    if (isCurrentUser) {
      tier = profile.tier;
    } else if (name) {
      if (name.includes("Mira") || name.includes("MH")) {
        tier = "Silver Planner";
      } else if (name.includes("Sajid") || name.includes("SR")) {
        tier = "Bronze Strategist";
      } else if (name.includes("Nabila") || name.includes("NC")) {
        tier = "Platinum Planner";
      } else if (name.includes("Sneho") || name.includes("SN")) {
        tier = "Gold Strategist";
      }
    }

    // Styling based on tier
    let bgCls = "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-100 dark:border-amber-900/30";
    let icon = <Crown className="w-3 h-3" />;

    if (tier.toLowerCase().includes("platinum")) {
      bgCls = "bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800";
      icon = <Star className="w-3 h-3 text-slate-600 dark:text-slate-400" />;
    } else if (tier.toLowerCase().includes("gold")) {
      bgCls = "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-100 dark:border-amber-900/30";
      icon = <Crown className="w-3 h-3 text-amber-600 dark:text-amber-400" />;
    } else if (tier.toLowerCase().includes("silver")) {
      bgCls = "bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800";
      icon = <Crown className="w-3 h-3 text-zinc-500" />;
    } else if (tier.toLowerCase().includes("bronze")) {
      bgCls = "bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400 border-orange-100 dark:border-orange-900/30";
      icon = <Crown className="w-3 h-3 text-orange-600 dark:text-orange-400" />;
    }

    return (
      <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold border shrink-0 ${bgCls}`}>
        {icon}
        {tier}
      </span>
    );
  }

  return null;
}
