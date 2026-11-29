import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { brl } from "@/lib/format";

export default function RevenueChart({ data }) {
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: -14, bottom: 0 }} barCategoryGap="28%">
          <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#E2E8F0" />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "#94A3B8", fontWeight: 600 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            width={70}
            tick={{ fontSize: 11, fill: "#94A3B8" }}
            tickFormatter={(value) => `R$${value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value}`}
          />
          <Tooltip
            cursor={{ fill: "rgba(249,115,22,0.06)" }}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #E2E8F0",
              fontSize: 12,
              boxShadow: "0 8px 24px -12px rgba(15,23,42,0.25)",
            }}
            formatter={(value) => [brl(value), "Faturamento"]}
          />
          <Bar dataKey="total" fill="#F97316" radius={[6, 6, 0, 0]} maxBarSize={38} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}