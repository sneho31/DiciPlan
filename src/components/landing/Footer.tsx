import { Link } from "@tanstack/react-router";

export function Footer() {
  return (
    <footer className="border-t border-slate-200/60 py-12 bg-white/40">
      <div className="max-w-6xl mx-auto px-5 md:px-8 grid md:grid-cols-4 gap-10">
        <div>
          <Link to="/" className="flex items-center gap-2">
            <span className="grid place-items-center w-7 h-7 rounded-md bg-ink text-paper font-bold text-xs tracking-tight">
              D
            </span>
            <span className="font-bold text-[17px] tracking-tight text-ink">DisciPlan</span>
          </Link>
          <p className="mt-3 text-sm text-muted-foreground max-w-xs">
            The Academic Second Brain — pacing your degree, not your panic.
          </p>
        </div>

        {[
          { title: "Product", items: ["Features", "How it works", "Pricing", "Changelog"] },
          { title: "Company", items: ["About", "Careers", "Press", "Contact"] },
          { title: "Legal", items: ["Privacy", "Terms", "Security", "Cookies"] },
        ].map((col) => (
          <div key={col.title}>
            <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground font-medium">
              {col.title}
            </div>
            <ul className="mt-4 space-y-2">
              {col.items.map((i) => (
                <li key={i}>
                  <a
                    href="#"
                    className="text-sm text-ink/70 hover:text-ink transition-colors"
                  >
                    {i}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="max-w-6xl mx-auto px-5 md:px-8 mt-10 pt-6 border-t border-slate-200/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>© {new Date().getFullYear()} DisciPlan. All rights reserved.</span>
        <span className="font-mono tabular-nums">v0.1.0 · early access</span>
      </div>
    </footer>
  );
}
