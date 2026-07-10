"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

const data = [
  { subject: "History", score: 78 },
  { subject: "Economics", score: 85 },
  { subject: "Political Sci", score: 72 },
  { subject: "Sociology", score: 88 },
];

export default function PerformanceChart() {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data}>
        <XAxis dataKey="subject" />
        <YAxis />
        <Tooltip />
        <Bar
          dataKey="score"
          fill="#facc15"
          radius={[8, 8, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
