import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from "recharts";
import { money } from "./service";
export default function Budget({ trips }) {
  const totals = {};
  for (const { type, price } of trips.flatMap((t) => t.items))
    totals[type] = (totals[type] || 0) + price;
  return (
    <ResponsiveContainer width="100%" height={130}>
      <BarChart
        data={Object.entries(totals).map(([type, total]) => ({ type, total }))}
      >
        <XAxis dataKey="type" />
        <Tooltip formatter={money} />
        <Bar dataKey="total" fill="#008cff" maxBarSize={60} />
      </BarChart>
    </ResponsiveContainer>
  );
}
