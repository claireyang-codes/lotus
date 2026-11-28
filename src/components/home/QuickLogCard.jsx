import { Link } from "@tanstack/react-router";
import { Moon, Activity, Flower2, ChevronRight } from "lucide-react";

const ACTIONS = [
  { to: "/sleep", label: "Log last night's sleep", hint: "Bedtime and wake time", icon: Moon },
  { to: "/exercise", label: "Log a workout", hint: "Or build a routine", icon: Activity },
  { to: "/cycle", label: "Track a period", hint: "Start and end dates", icon: Flower2 },
];

export default function QuickLogCard() {
  return (
    <div className="h-full rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        Quick log
      </p>
      <div className="mt-3 flex flex-col divide-y divide-secondary/30">
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.to}
              to={action.to}
              className="group flex items-center gap-3 py-3 first:pt-1 last:pb-0"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-foreground">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-foreground">
                  {action.label}
                </span>
                <span className="block truncate text-xs text-muted-foreground">{action.hint}</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}