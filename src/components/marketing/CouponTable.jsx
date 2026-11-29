import { Trash2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { brl } from "@/lib/format";
import { cn } from "@/lib/utils";

export function discountLabel(coupon) {
  if (coupon.discount_type === "percent") return `${coupon.value}% OFF`;
  if (coupon.discount_type === "fixed") return `${brl(coupon.value)} OFF`;
  return "Frete grátis";
}

export default function CouponTable({ coupons, onToggle, onDelete }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
            <TableHead className="text-[11px] uppercase tracking-wide">Cupom</TableHead>
            <TableHead className="text-[11px] uppercase tracking-wide">Benefício</TableHead>
            <TableHead className="text-[11px] uppercase tracking-wide">Mínimo</TableHead>
            <TableHead className="text-[11px] uppercase tracking-wide">Usos</TableHead>
            <TableHead className="text-[11px] uppercase tracking-wide">Status</TableHead>
            <TableHead className="text-right text-[11px] uppercase tracking-wide">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {coupons.map((coupon) => {
            const used = Number(coupon.uses || 0);
            const limit = Number(coupon.max_uses || 0);
            const progress = limit ? Math.min(100, Math.round((used / limit) * 100)) : 0;

            return (
              <TableRow key={coupon.id}>
                <TableCell>
                  <p className="font-mono text-[12.5px] font-bold tracking-[0.08em] text-slate-900">{coupon.code}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{coupon.description || "—"}</p>
                </TableCell>
                <TableCell>
                  <span className="inline-flex rounded-full bg-orange-50 px-2 py-1 text-[11px] font-bold text-orange-600">
                    {discountLabel(coupon)}
                  </span>
                </TableCell>
                <TableCell className="text-[12px] font-semibold text-slate-600">{brl(coupon.min_order || 0)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-semibold text-slate-700">
                      {used}
                      {limit ? `/${limit}` : ""}
                    </span>
                    {limit ? (
                      <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-slate-900" style={{ width: `${progress}%` }} />
                      </div>
                    ) : null}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    <Switch checked={Boolean(coupon.active)} onCheckedChange={(value) => onToggle(coupon, value)} />
                    <span
                      className={cn(
                        "text-[11px] font-semibold",
                        coupon.active ? "text-emerald-600" : "text-slate-400",
                      )}
                    >
                      {coupon.active ? "Ativo" : "Pausado"}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <button
                    type="button"
                    onClick={() => onDelete(coupon)}
                    aria-label="Excluir cupom"
                    className="grid h-7 w-7 place-items-center rounded-lg text-slate-300 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}