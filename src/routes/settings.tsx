import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { TopHeader } from "@/components/dashboard/TopHeader";
import { MobileTabBar } from "@/components/dashboard/MobileTabBar";
import { useUserStats, PHOTO_PRESETS, getPhotoClass } from "@/hooks/useUserStats";
import { 
  User, 
  Settings, 
  Bell, 
  Trash2, 
  ShieldAlert, 
  Check, 
  RefreshCw,
  Lock,
  Upload,
  Image as ImageIcon
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "DisciPlan — Settings" },
      {
        name: "description",
        content: "Configure your academic second brain profile, notifications, and preferences.",
      },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const {
    profile,
    preferences,
    updateProfile,
    togglePreference,
    resetData,
    logout,
  } = useUserStats();

  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [photo, setPhoto] = useState(profile.photo);
  const [role, setRole] = useState(profile.role || "student");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setSaveSuccess(false);

    setTimeout(() => {
      updateProfile({ name, email, photo, role });
      setIsSavingProfile(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 800);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess(false);

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match!");
      return;
    }

    setIsChangingPassword(true);
    setTimeout(() => {
      setIsChangingPassword(false);
      setPasswordSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setPasswordSuccess(false), 3000);
    }, 800);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setPhoto(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSimulatedDelete = () => {
    alert("Simulating account deletion! Clearing data and redirecting...");
    resetData();
  };

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-background text-foreground animate-in fade-in duration-200">
      <TopHeader />
      <div className="flex-1 flex min-h-0">
        <main className="flex-1 overflow-y-auto no-scrollbar pb-20 md:pb-0">
          <div className="max-w-4xl mx-auto px-5 md:px-8 py-8 space-y-8">
            {/* Page Header */}
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                App Preferences
              </p>
              <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight mt-2 text-slate-800 leading-[1.05]">
                Settings
              </h1>
              <p className="text-muted-foreground mt-2 max-w-xl text-xs font-medium">
                Customize your academic profile details, photo avatars, passwords, and notification options.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Left Column Settings Menu (Navigation indicators) */}
              <div className="space-y-1.5 md:col-span-1">
                <div className="p-3 bg-muted/40 dark:bg-muted/10 border border-border rounded-xl space-y-1">
                  <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider px-2 py-1">
                    Sections
                  </div>
                  <a href="#profile" className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-white dark:bg-card border border-border/80 text-foreground shadow-sm transition">
                    <User className="w-3.5 h-3.5 text-rose" />
                    Profile Details
                  </a>
                  <a href="#security" className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition">
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                    Security & Password
                  </a>
                  <a href="#notifications" className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition">
                    <Bell className="w-3.5 h-3.5 text-slate-400" />
                    Notifications
                  </a>
                  <a href="#danger" className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-rose hover:bg-rose-soft/10 transition">
                    <ShieldAlert className="w-3.5 h-3.5 text-rose/80" />
                    Danger Zone
                  </a>
                </div>
              </div>

              {/* Right Column (Form cards) */}
              <div className="space-y-6 md:col-span-2">
                
                {/* Profile Card */}
                <div id="profile" className="p-5 bg-white dark:bg-card border border-border rounded-2xl shadow-sm space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-border/60">
                    <div className="w-8 h-8 rounded-lg bg-rose-soft/20 flex items-center justify-center text-rose">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold">Profile Details</h3>
                      <p className="text-[10px] text-muted-foreground">Manage your identity and profile photo</p>
                    </div>
                  </div>

                  {saveSuccess && (
                    <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 text-emerald-800 dark:text-emerald-300 text-xs rounded-xl font-medium">
                      <Check className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      Profile details saved successfully!
                    </div>
                  )}

                  <form onSubmit={handleSaveProfile} className="space-y-4">
                    
                    {/* Profile Photo Uploader */}
                    <div className="space-y-2.5 pb-2">
                      <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">Profile Photo</label>
                      <div className="flex items-center gap-4 flex-wrap">
                        
                        {/* Avatar Live Preview */}
                        <div className="relative shrink-0">
                          {photo && typeof photo === "string" && (photo.startsWith("data:image") || photo.startsWith("http")) ? (
                            <img src={photo} alt="Preview" className="w-16 h-16 rounded-full object-cover border-2 border-rose shadow-sm" />
                          ) : (
                            <div className={cn("w-16 h-16 rounded-full bg-gradient-to-br grid place-items-center text-white font-bold text-2xl border-2 border-rose shadow-sm select-none", getPhotoClass(photo))}>
                              {(name.trim().split(/\s+/)[0][0] + (name.trim().split(/\s+/)[1]?.[0] || "")).toUpperCase()}
                            </div>
                          )}
                        </div>

                        {/* Presets and Upload button */}
                        <div className="flex-1 min-w-[200px] space-y-2.5">
                          <div className="flex gap-2 flex-wrap">
                            {Object.keys(PHOTO_PRESETS).map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => setPhoto(preset)}
                                className={cn(
                                  "w-7 h-7 rounded-full bg-gradient-to-br border cursor-pointer hover:scale-105 transition",
                                  PHOTO_PRESETS[preset],
                                  photo === preset ? "border-rose border-2 scale-110 shadow-sm" : "border-transparent"
                                )}
                              />
                            ))}
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="file"
                              id="settings-photo-file"
                              accept="image/*"
                              onChange={handlePhotoUpload}
                              className="hidden"
                            />
                            <label
                              htmlFor="settings-photo-file"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-300 text-[10px] font-bold cursor-pointer transition shadow-sm"
                            >
                              <Upload className="w-3.5 h-3.5 text-rose" />
                              Upload Custom Image
                            </label>
                          </div>
                        </div>

                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Full Name</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="w-full h-10 px-3.5 rounded-xl border border-border bg-background text-xs font-semibold focus:outline-none focus:border-rose focus:ring-1 focus:ring-rose transition"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Email Address</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full h-10 px-3.5 rounded-xl border border-border bg-background text-xs font-semibold focus:outline-none focus:border-rose focus:ring-1 focus:ring-rose transition"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Account Role</label>
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value as "student" | "faculty" | "admin")}
                        required
                        className="w-full h-10 px-3.5 rounded-xl border border-border bg-background text-xs font-semibold focus:outline-none focus:border-rose focus:ring-1 focus:ring-rose transition cursor-pointer"
                      >
                        <option value="student">Student</option>
                        <option value="faculty">Faculty Member</option>
                        <option value="admin">Administrator</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className="px-4 h-9 bg-rose hover:bg-rose/90 text-white text-xs font-bold rounded-full transition shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {isSavingProfile ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        "Save Profile"
                      )}
                    </button>
                  </form>
                </div>

                {/* Security/Password Card */}
                <div id="security" className="p-5 bg-white dark:bg-card border border-border rounded-2xl shadow-sm space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-border/60">
                    <div className="w-8 h-8 rounded-lg bg-rose-soft/20 flex items-center justify-center text-rose">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold">Security & Password</h3>
                      <p className="text-[10px] text-muted-foreground">Manage your credentials and sign-in protection</p>
                    </div>
                  </div>

                  {passwordSuccess && (
                    <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 text-emerald-800 dark:text-emerald-300 text-xs rounded-xl font-medium">
                      <Check className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      Password changed successfully!
                    </div>
                  )}

                  {passwordError && (
                    <div className="flex items-center gap-2 p-3 bg-rose-soft/10 border border-rose/20 text-rose text-xs rounded-xl font-medium animate-pulse">
                      <ShieldAlert className="w-4 h-4 shrink-0 text-rose" />
                      {passwordError}
                    </div>
                  )}

                  <form onSubmit={handleChangePassword} className="space-y-3.5">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Current Password</label>
                      <input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                        placeholder="••••••••"
                        className="w-full h-10 px-3.5 rounded-xl border border-border bg-background text-xs font-semibold focus:outline-none focus:border-rose focus:ring-1 focus:ring-rose transition"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">New Password</label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        placeholder="••••••••"
                        className="w-full h-10 px-3.5 rounded-xl border border-border bg-background text-xs font-semibold focus:outline-none focus:border-rose focus:ring-1 focus:ring-rose transition"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Confirm New Password</label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        placeholder="••••••••"
                        className="w-full h-10 px-3.5 rounded-xl border border-border bg-background text-xs font-semibold focus:outline-none focus:border-rose focus:ring-1 focus:ring-rose transition"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isChangingPassword}
                      className="px-4 h-9 bg-rose hover:bg-rose/90 text-white text-xs font-bold rounded-full transition shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {isChangingPassword ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          Updating...
                        </>
                      ) : (
                        "Update Password"
                      )}
                    </button>
                  </form>
                </div>

                {/* Notifications Card */}
                <div id="notifications" className="p-5 bg-white dark:bg-card border border-border rounded-2xl shadow-sm space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-border/60">
                    <div className="w-8 h-8 rounded-lg bg-rose-soft/20 flex items-center justify-center text-rose">
                      <Bell className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold">Notifications</h3>
                      <p className="text-[10px] text-muted-foreground">Configure push alerts and strategy digests</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    
                    {/* Push Notifications */}
                    <div className="flex items-center justify-between py-3 border-b border-border/40">
                      <div>
                        <p className="text-xs font-semibold text-foreground">Push Notifications</p>
                        <p className="text-[10px] text-muted-foreground leading-normal mt-0.5">Receive immediate desktop banner notifications for approaching deadlines</p>
                      </div>
                      <button
                        onClick={() => togglePreference("pushNotifications")}
                        className={cn(
                          "w-10 h-6 rounded-full transition-colors relative cursor-pointer",
                          preferences.pushNotifications ? "bg-rose" : "bg-muted-foreground/30"
                        )}
                      >
                        <span className={cn(
                          "w-4 h-4 rounded-full bg-white absolute top-1 transition-all",
                          preferences.pushNotifications ? "left-5" : "left-1"
                        )} />
                      </button>
                    </div>

                    {/* Email Alerts */}
                    <div className="flex items-center justify-between py-3 border-b border-border/40">
                      <div>
                        <p className="text-xs font-semibold text-foreground">Email Notifications</p>
                        <p className="text-[10px] text-muted-foreground leading-normal mt-0.5">Alert me via email when grade releases and comments are published</p>
                      </div>
                      <button
                        onClick={() => togglePreference("emailNotifications")}
                        className={cn(
                          "w-10 h-6 rounded-full transition-colors relative cursor-pointer",
                          preferences.emailNotifications ? "bg-rose" : "bg-muted-foreground/30"
                        )}
                      >
                        <span className={cn(
                          "w-4 h-4 rounded-full bg-white absolute top-1 transition-all",
                          preferences.emailNotifications ? "left-5" : "left-1"
                        )} />
                      </button>
                    </div>

                    {/* Weekly digest */}
                    <div className="flex items-center justify-between py-3">
                      <div>
                        <p className="text-xs font-semibold text-foreground">Weekly Digest & Analysis</p>
                        <p className="text-[10px] text-muted-foreground leading-normal mt-0.5">Receive weekly productivity summaries and suggestions from the strategy agent</p>
                      </div>
                      <button
                        onClick={() => togglePreference("weeklyDigest")}
                        className={cn(
                          "w-10 h-6 rounded-full transition-colors relative cursor-pointer",
                          preferences.weeklyDigest ? "bg-rose" : "bg-muted-foreground/30"
                        )}
                      >
                        <span className={cn(
                          "w-4 h-4 rounded-full bg-white absolute top-1 transition-all",
                          preferences.weeklyDigest ? "left-5" : "left-1"
                        )} />
                      </button>
                    </div>

                  </div>
                </div>

                {/* Danger Zone Card */}
                <div id="danger" className="p-5 bg-rose-soft/5 dark:bg-rose-soft/5 border border-rose/25 rounded-2xl space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-rose/10">
                    <div className="w-8 h-8 rounded-lg bg-rose-soft/20 flex items-center justify-center text-rose">
                      <ShieldAlert className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-rose">Danger Zone</h3>
                      <p className="text-[10px] text-rose/70">Wipe configuration data or delete profile</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-3.5 bg-white dark:bg-card border border-rose/10 rounded-xl">
                      <div>
                        <p className="text-xs font-bold text-foreground">Reset Application Data</p>
                        <p className="text-[10px] text-muted-foreground leading-normal mt-0.5">This will clear localStorage profiles, points, and notifications defaults.</p>
                      </div>
                      <button
                        onClick={resetData}
                        className="px-3.5 h-8 border border-rose/30 bg-transparent text-rose text-xs font-bold rounded-full hover:bg-rose-soft/10 transition shrink-0 cursor-pointer flex items-center gap-1.5 shadow-sm"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Reset Data
                      </button>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-3.5 bg-white dark:bg-card border border-rose/10 rounded-xl">
                      <div>
                        <p className="text-xs font-bold text-rose">Delete DisciPlan Account</p>
                        <p className="text-[10px] text-muted-foreground leading-normal mt-0.5 font-medium">Permanently deletes your strategy account profile and course prefs logs.</p>
                      </div>
                      
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button className="px-3.5 h-8 bg-rose text-white text-xs font-bold rounded-full hover:bg-rose/90 transition shrink-0 cursor-pointer flex items-center gap-1.5 shadow-sm">
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete Profile
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="max-w-md w-full bg-popover border border-border shadow-2xl rounded-2xl p-6">
                          <AlertDialogHeader className="text-left">
                            <AlertDialogTitle className="text-lg font-bold flex items-center gap-2 text-rose">
                              <ShieldAlert className="w-5 h-5 text-rose animate-pulse" />
                              Are you absolutely sure?
                            </AlertDialogTitle>
                            <AlertDialogDescription className="text-xs text-muted-foreground leading-relaxed mt-2">
                              This action is final. Your academic points, level tiers, scheduler integration, and notifications logs will be permanently erased.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="mt-4 flex gap-2">
                            <AlertDialogCancel className="h-9 px-4 rounded-full border border-border text-xs font-bold cursor-pointer">
                              Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={handleSimulatedDelete}
                              className="h-9 px-4 rounded-full bg-rose text-white text-xs font-bold hover:bg-rose/90 transition cursor-pointer"
                            >
                              Yes, Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </main>
      </div>
      <MobileTabBar />
    </div>
  );
}
