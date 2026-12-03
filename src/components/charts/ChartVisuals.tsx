import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface MassPoint {
  day: string;
  terpilah: number;
  residu: number;
}

interface Slice {
  name: string;
  value: number;
  color: string;
}

export function BalanceChart({
  data,
  compact = false,
}: {
  data: MassPoint[];
  compact?: boolean;
}) {
  return (
    <ResponsiveContainer width="100%" height={compact ? 175 : "100%"}>
      <BarChart
        data={data}
        margin={{
          top: 10,
          right: compact ? 4 : 12,
          left: compact ? -28 : 0,
          bottom: 0,
        }}
      >
        <CartesianGrid
          vertical={false}
          stroke="#edf0e9"
          strokeDasharray="3 4"
        />
        <XAxis
          dataKey="day"
          axisLine={false}
          tickLine={false}
          tick={{ fill: "#8b9288", fontSize: compact ? 11 : 12 }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: "#8b9288", fontSize: compact ? 10 : 11 }}
        />
        <Tooltip
          cursor={{ fill: "#f5f6ef" }}
          contentStyle={{
            borderRadius: 12,
            border: "1px solid #e8ece4",
            boxShadow: "0 8px 24px #24372d12",
          }}
        />
        <Bar dataKey="terpilah" name="Terpilah" stackId="a" fill="#9bbba4" />
        <Bar
          dataKey="residu"
          name="Residu"
          stackId="a"
          fill="#e8b99e"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DonutChart({ data }: { data: Slice[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          innerRadius={69}
          outerRadius={94}
          paddingAngle={4}
          stroke="none"
        >
          {data.map((entry) => (
            <Cell key={entry.name} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
}
