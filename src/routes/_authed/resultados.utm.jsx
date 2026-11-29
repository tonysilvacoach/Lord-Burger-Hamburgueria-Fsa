import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Copy, Link2 } from "lucide-react";
import { toast } from "sonner";
import SectionCard from "@/components/common/SectionCard";
import PeriodPicker from "@/components/reports/PeriodPicker";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import useReportData from "@/hooks/useReportData";
import { brl, orderTotal } from "@/lib/format";
import { channelSplit, withinPeriod } from "@/lib/reports";

export const Route = createFileRoute("/_authed/resultados/utm")({
  head: () => ({ meta: [{ title: "Resultados · UTM" }] }),
  component: UtmPage,
});

const SOURCES = ["instagram", "whatsapp", "facebook", "google", "tiktok"];
const MEDIUMS = ["social", "cpc", "organico", "email"];

function UtmPage() {
  const { orders, loading } = useReportData();
  const [days, setDays] = useState(30);
  const [form, setForm] = useState({ source: "instagram", medium: "social", campaign: "promo-semana" });

  const base = typeof window === "undefined" ? "" : window.location.origin;
  const link = `${base}/?utm_source=${encodeURIComponent(form.source)}&utm_medium=${encodeURIComponent(
    form.medium,
  )}&utm_campaign=${encodeURIComponent(form.campaign)}`;

  const channels = useMemo(() => channelSplit(withinPeriod(orders, days)), [orders, days]);

  const campaigns = useMemo(() => {
    const map = new Map();
    withinPeriod(orders, days).forEach((order) => {
      const key = order.utm_campaign || "sem campanha";
      const entry = map.get(key) || { key, orders: 0, revenue: 0 };
      entry.orders += 1;
      if (order.status === "concluido") entry.revenue += orderTotal(order);
      map.set(key, entry);
    });
    return [...map.values()].sort((a, b) => b.revenue - a.revenue);
  }, [orders, days]);

  const copy = async () => {
    await navigator.clipboard.writeText(link);
    toast.success("Link copiado");
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Gerador de link com UTM" description="Use nas campanhas para identificar a origem">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="utm-source" className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                  Origem
                </label>
                <select
                  id="utm-source"
                  value={form.source}
                  onChange={(event) => setForm((prev) => ({ ...prev, source: event.target.value }))}
                  className="h-10 w-full rounded-xl border border-border bg-white px-3 text-[12.5px] outline-none focus:border-primary/40"
                >
                  {SOURCES.map((source) => (
                    <option key={source} value={source}>
                      {source}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="utm-medium" className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                  Mídia
                </label>
                <select
                  id="utm-medium"
                  value={form.medium}
                  onChange={(event) => setForm((prev) => ({ ...prev, medium: event.target.value }))}
                  className="h-10 w-full rounded-xl border border-border bg-white px-3 text-[12.5px] outline-none focus:border-primary/40"
                >
                  {MEDIUMS.map((medium) => (
                    <option key={medium} value={medium}>
                      {medium}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="utm-campaign" className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Campanha
              </label>
              <input
                id="utm-campaign"
                value={form.campaign}
                onChange={(event) => setForm((prev) => ({ ...prev, campaign: event.target.value }))}
                className="h-10 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
              />
            </div>
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5">
              <p className="break-all text-[11.5px] text-slate-500">{link}</p>
            </div>
            <button
              type="button"
              onClick={copy}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-[12.5px] font-bold text-white transition hover:bg-slate-800"
            >
              <Copy className="h-3.5 w-3.5" />
              Copiar link
            </button>
          </div>
        </SectionCard>

        <SectionCard
          title="Origens rastreadas"
          description="Pedidos por canal no período"
          action={<PeriodPicker value={days} onChange={setDays} />}
        >
          <div className="divide-y divide-slate-100">
            {channels.map((channel) => (
              <div key={channel.key} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                <div className="flex items-center gap-2">
                  <Link2 className="h-3.5 w-3.5 text-slate-300" />
                  <span className="text-[12.5px] font-semibold text-slate-700">{channel.label}</span>
                </div>
                <span className="text-[12px] text-slate-500">
                  {loading ? "—" : `${channel.count} pedidos · ${brl(channel.revenue)}`}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Pedidos por campanha" description="Atribuição vinda dos anúncios e links com UTM">
        {campaigns.length === 0 ? (
          <p className="text-[12.5px] text-slate-400">Nenhum pedido atribuído a campanhas neste período.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {campaigns.map((campaign) => (
              <div key={campaign.key} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                <span className="truncate text-[12.5px] font-semibold text-slate-700">{campaign.key}</span>
                <span className="shrink-0 text-[12px] text-slate-500">
                  {campaign.orders} pedidos · {brl(campaign.revenue)}
                </span>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
              <TableHead className="text-[11px] uppercase tracking-wide">Campanha sugerida</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Link</TableHead>
              <TableHead className="text-right text-[11px] uppercase tracking-wide">Pedidos</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {channels.map((channel) => (
              <TableRow key={channel.key}>
                <TableCell className="text-[12.5px] font-semibold text-slate-800">{channel.label}</TableCell>
                <TableCell className="max-w-[420px] truncate text-[11.5px] text-slate-500">
                  {`${base}/?utm_source=${channel.key}&utm_medium=social&utm_campaign=${channel.key}`}
                </TableCell>
                <TableCell className="text-right text-[12.5px] text-slate-600">{channel.count}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}