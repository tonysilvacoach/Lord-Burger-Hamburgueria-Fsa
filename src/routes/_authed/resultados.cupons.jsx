import { createFileRoute } from "@tanstack/react-router";
import { Ticket, TicketCheck, TicketPercent } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatCard from "@/components/overview/StatCard";
import { discountLabel } from "@/components/marketing/CouponTable";
import useReportData from "@/hooks/useReportData";
import { brl } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/resultados/cupons")({
  head: () => ({ meta: [{ title: "Resultados · Cupons" }] }),
  component: CuponsPage,
});

function CuponsPage() {
  const { coupons, loading } = useReportData();
  const active = coupons.filter((coupon) => coupon.active);
  const redemptions = coupons.reduce((sum, coupon) => sum + Number(coupon.uses || 0), 0);
  const average = coupons.length ? redemptions / coupons.length : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Cupons ativos" value={loading ? "—" : active.length} hint={`${coupons.length} criados`} icon={Ticket} tone="primary" />
        <StatCard label="Resgates" value={loading ? "—" : redemptions} hint="total de usos registrados" icon={TicketCheck} tone="emerald" />
        <StatCard
          label="Média por cupom"
          value={loading ? "—" : average.toFixed(1).replace(".", ",")}
          hint="usos por cupom"
          icon={TicketPercent}
          tone="sky"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
              <TableHead className="text-[11px] uppercase tracking-wide">Cupom</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Benefício</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Mínimo</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Usos</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Validade</TableHead>
              <TableHead className="text-right text-[11px] uppercase tracking-wide">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-[12.5px] text-slate-400">
                  Carregando cupons...
                </TableCell>
              </TableRow>
            )}
            {!loading && coupons.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-[12.5px] text-slate-400">
                  Nenhum cupom criado ainda.
                </TableCell>
              </TableRow>
            )}
            {!loading &&
              coupons.map((coupon) => {
                const used = Number(coupon.uses || 0);
                const limit = Number(coupon.max_uses || 0);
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
                    <TableCell className="text-[12.5px] font-semibold text-slate-700">
                      {used}
                      {limit ? `/${limit}` : ""}
                    </TableCell>
                    <TableCell className="text-[12px] text-slate-500">
                      {coupon.valid_until
                        ? new Date(`${coupon.valid_until}T12:00:00`).toLocaleDateString("pt-BR")
                        : "sem prazo"}
                    </TableCell>
                    <TableCell className="text-right">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2 py-1 text-[11px] font-bold",
                          coupon.active ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500",
                        )}
                      >
                        {coupon.active ? "Ativo" : "Pausado"}
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}