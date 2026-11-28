import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

const TOOLTIP = {
  background: "hsl(var(--card))",
  border: "1px solid hsl(var(--secondary))",
  borderRadius: 12,
  fontSize: 12,
  color: "hsl(var(--foreground))",
};

export default function FoodGroupChart({ data }) {
  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={48}
            outerRadius={74}
            paddingAngle={2}
            stroke="hsl(var(--card))"
            strokeWidth={2}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.fill} />
            ))}
          </Pie>
          <Tooltip contentStyle={TOOLTIP} formatter={(value, name) => [`${value} items`, name]} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}