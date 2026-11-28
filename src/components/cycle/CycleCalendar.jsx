import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { periodDays } from "@/lib/cycle";
import { toISO } from "@/lib/format";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function CycleCalendar({ records, today }) {
  const [offset, setOffset] = useState(0);
  const base = new Date(`${today}T12:00:00`);
  const view = new Date(base.getFullYear(), base.getMonth() + offset, 1);
  const year = view.getFullYear();
  const month = view.getMonth();

  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const period = useMemo(() => periodDays(records), [records]);

  const cells = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">
          {view.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        </h2>
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-full"
            aria-label="Previous month"
            onClick={() => setOffset((o) => o - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-full"
            aria-label="Next month"
            onClick={() => setOffset((o) => o + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((day) => (
          <span key={day} className="pb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            {day}
          </span>
        ))}
        {cells.map((date, i) => {
          if (!date) return <span key={`empty-${i}`} />;
          const iso = toISO(date);
          const isPeriod = period.has(iso);
          const isToday = iso === today;
          return (
            <span
              key={iso}
              className={cn(
                "flex aspect-square items-center justify-center rounded-full text-sm",
                isPeriod && "bg-destructive/35 font-semibold text-foreground",
                isToday && "ring-2 ring-primary ring-offset-1 ring-offset-card",
                !isPeriod && !isToday && "text-foreground/75"
              )}
            >
              {date.getDate()}
            </span>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-4 border-t border-secondary/40 pt-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-destructive/60" /> Recorded period day
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full ring-2 ring-primary" /> Today
        </span>
      </div>
    </div>
  );
}