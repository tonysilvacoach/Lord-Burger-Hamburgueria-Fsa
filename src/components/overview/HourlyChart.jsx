import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { brl } from "@/lib/format";

export default function HourlyChart({ data }) {
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
          <defs>
            <linearGradient id="hourlySales" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F97316" stopOpacity={0.38} />
              <stop offset="100%" stopColor="#F97316" stopOpacity={0.02} />
            </linearGradient>
          </defs>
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
            width={68}
            tick={{ fontSize: 11, fill: "#94A3B8" }}
            tickFormatter={(value) => (value >= 1000 ? `R$${(value / 1000).toFixed(1)}k` : `R$${value}`)}
          />
          <Tooltip
            cursor={{ stroke: "#F97316", strokeWidth: 1, strokeDasharray: "4 4" }}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #E2E8F0",
              fontSize: 12,
              boxShadow: "0 8px 24px -12px rgba(15,23,42,0.25)",
            }}
            formatter={(value, _name, entry) => [brl(value), `${entry?.payload?.orders ?? 0} pedido(s)`]}
          />
          <Area
            type="monotone"
            dataKey="total"
            stroke="#F97316"
            strokeWidth={2.5}
            fill="url(#hourlySales)"
            dot={{ r: 3, fill: "#fff", stroke: "#F97316", strokeWidth: 2 }}
            activeDot={{ r: 5 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}