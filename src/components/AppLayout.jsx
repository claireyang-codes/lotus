import { useState } from "react";
import { Link, Outlet, useLocation } from "@tanstack/react-router";
import {
  Home,
  BarChart3,
  Leaf,
  Moon,
  Activity,
  Flower2,
  Stethoscope,
  LogOut,
  MoreHorizontal,
} from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import Flower from "@/components/Flower";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";

export const NAV = [
  { to: "/", label: "Home", icon: Home },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/nutrition", label: "Nutrition", icon: Leaf },
  { to: "/sleep", label: "Sleep", icon: Moon },
  { to: "/exercise", label: "Exercise", icon: Activity },
  { to: "/cycle", label: "Cycle", icon: Flower2 },
  { to: "/doctor-log", label: "Doctor Log", icon: Stethoscope },
];

const BOTTOM = NAV.slice(0, 4);
const MORE = NAV.slice(4);

function isActive(pathname, to) {
  return to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);
}

function NavItem({ item, active, onNavigate }) {
  const Icon = item.icon;
  return (
    <Link
      to={item.to}
      onClick={onNavigate}
      className={cn(
        "flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-primary text-primary-foreground shadow-[0_1px_2px_rgba(45,55,72,0.08)]"
          : "text-foreground/75 hover:bg-primary/10 hover:text-foreground"
      )}
    >
      <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
      {item.label}
    </Link>
  );
}

export default function AppLayout() {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const [moreOpen, setMoreOpen] = useState(false);
  const firstName = (user?.full_name || "").split(" ")[0];

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col border-r border-secondary/40 bg-card/70 px-5 py-8 lg:flex print:hidden">
        <Link to="/" className="flex items-center gap-2.5 px-1.5">
          <Flower className="h-8 w-8" petal="hsl(var(--primary))" heart="hsl(var(--accent))" />
          <span className="font-display text-2xl font-bold tracking-tight">lotus</span>
        </Link>
        <p className="mt-1.5 px-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          PCOS wellness companion
        </p>

        <nav className="mt-8 flex flex-col gap-1">
          {NAV.map((item) => (
            <NavItem key={item.to} item={item} active={isActive(pathname, item.to)} />
          ))}
        </nav>

        <div className="mt-auto rounded-2xl border border-secondary/40 bg-background/60 p-3.5">
          <p className="truncate text-sm font-medium">{user?.full_name || "Welcome"}</p>
          <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
          <button
            type="button"
            onClick={() => logout()}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-secondary/50 bg-card px-3 py-2 text-xs font-medium text-foreground/80 transition-colors hover:bg-primary/10"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </div>
      </aside>

      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-secondary/40 bg-background/90 px-4 py-3 backdrop-blur lg:hidden print:hidden">
        <Link to="/" className="flex items-center gap-2">
          <Flower className="h-7 w-7" petal="hsl(var(--primary))" heart="hsl(var(--accent))" />
          <span className="font-display text-xl font-bold tracking-tight">lotus</span>
        </Link>
        <span className="truncate text-xs text-muted-foreground">{firstName || "Welcome"}</span>
      </header>

      <main className="lg:pl-[260px] print:pl-0">
        <div className="mx-auto w-full max-w-[1180px] px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pb-16 lg:pt-10 print:max-w-none print:p-0">
          <Outlet />
        </div>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-secondary/40 bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden print:hidden">
        <div className="mx-auto flex max-w-md items-stretch justify-between px-2">
          {BOTTOM.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className="flex min-w-0 flex-1 flex-col items-center gap-1 px-1 py-2.5"
              >
                <span
                  className={cn(
                    "flex h-9 w-full max-w-[64px] items-center justify-center rounded-full transition-colors",
                    active ? "bg-primary text-primary-foreground" : "text-foreground/65"
                  )}
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                </span>
                <span
                  className={cn(
                    "truncate text-[11px] font-medium",
                    active ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className="flex min-w-0 flex-1 flex-col items-center gap-1 px-1 py-2.5"
          >
            <span
              className={cn(
                "flex h-9 w-full max-w-[64px] items-center justify-center rounded-full transition-colors",
                MORE.some((m) => isActive(pathname, m.to))
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground/65"
              )}
            >
              <MoreHorizontal className="h-5 w-5" />
            </span>
            <span className="truncate text-[11px] font-medium text-muted-foreground">More</span>
          </button>
        </div>
      </nav>

      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent side="bottom" className="rounded-t-[24px] bg-background">
          <SheetHeader className="text-left">
            <SheetTitle className="font-display text-lg">More</SheetTitle>
          </SheetHeader>
          <div className="mt-3 flex flex-col gap-1 pb-4">
            {MORE.map((item) => (
              <NavItem
                key={item.to}
                item={item}
                active={isActive(pathname, item.to)}
                onNavigate={() => setMoreOpen(false)}
              />
            ))}
            <button
              type="button"
              onClick={() => logout()}
              className="mt-2 flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-foreground/75 hover:bg-primary/10"
            >
              <LogOut className="h-[18px] w-[18px]" strokeWidth={1.8} /> Sign out
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}