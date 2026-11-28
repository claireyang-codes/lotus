import { Link, useLocation } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

const TABS = [
  { to: "/nutrition", label: "Pantry" },
  { to: "/nutrition/recipes", label: "Recipes" },
  { to: "/nutrition/shopping", label: "Shopping list" },
  { to: "/nutrition/substitutions", label: "Substitutions" },
];

export default function NutritionTabs() {
  const { pathname } = useLocation();

  return (
    <nav className="flex gap-1.5 overflow-x-auto rounded-full border border-secondary/50 bg-card p-1.5">
      {TABS.map((tab) => {
        const active = pathname === tab.to;
        return (
          <Link
            key={tab.to}
            to={tab.to}
            className={cn(
              "whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary text-primary-foreground"
                : "text-foreground/70 hover:bg-primary/10 hover:text-foreground"
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}