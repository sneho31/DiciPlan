import { Home, Calendar, BookOpen, Trophy, Plus } from "lucide-react";
import { Link } from "@tanstack/react-router";

const items: { icon: typeof Home; label: string; to?: string; primary?: boolean }[] = [
  { icon: Home, label: "Home", to: "/app" },
  { icon: Calendar, label: "Calendar", to: "/app" },
  { icon: Plus, label: "Add", primary: true },
  { icon: BookOpen, label: "Courses", to: "/courses" },
  { icon: Trophy, label: "You", to: "/app" },
];

export function MobileTabBar() {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 border-t border-border bg-background/85 backdrop-blur-md">
      <ul className="grid grid-cols-5 h-full">
        {items.map(({ icon: Icon, label, primary, to }) => (
          <li key={label} className="grid place-items-center">
            {primary ? (
              <button className="w-12 h-12 -mt-4 rounded-full bg-rose text-white grid place-items-center shadow-lg shadow-rose/30">
                <Icon className="w-5 h-5" />
              </button>
            ) : (
              <Link
                to={to!}
                className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground"
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px]">{label}</span>
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
