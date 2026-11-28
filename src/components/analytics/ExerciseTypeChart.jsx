import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const TOOLTIP = {
  background: "hsl(var(--card))",
  border: "1px solid hsl(var(--secondary))",
  borderRadius: 12,
  fontSize: 12,
  color: "hsl(var(--foreground))",
};

export default function ExerciseTypeChart({ data }) {
  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--secondary))" vertical={false} />
          <XAxis
            dataKey="name"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: "#5A6474" }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: "#5A6474" }}
            unit="m"
          />
          <Tooltip
            contentStyle={TOOLTIP}
            formatter={(value) => [`${value} min`, "Minutes"]}
            cursor={{ fill: "hsl(var(--secondary) / 0.25)" }}
          />
          <Bar dataKey="minutes" fill="hsl(var(--chart-2))" radius={[8, 8, 0, 0]} maxBarSize={56} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}