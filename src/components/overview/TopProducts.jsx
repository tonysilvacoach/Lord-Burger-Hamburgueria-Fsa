import { brl } from "@/lib/format";

export default function TopProducts({ items }) {
  const max = Math.max(...items.map((item) => item.qty), 1);

  return (
    <div className="space-y-3">
      {items.length === 0 && (
        <p className="text-[12.5px] text-slate-400">Ainda não há itens vendidos hoje.</p>
      )}
      {items.map((item, index) => (
        <div key={item.name}>
          <div className="flex items-baseline justify-between gap-3">
            <p className="truncate text-[12.5px] font-semibold text-slate-700">
              <span className="mr-1.5 text-slate-300">{index + 1}.</span>
              {item.name}
            </p>
            <span className="shrink-0 text-[12px] font-semibold text-slate-500">{brl(item.revenue)}</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-orange-400 to-orange-500"
              style={{ width: `${Math.round((item.qty / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}