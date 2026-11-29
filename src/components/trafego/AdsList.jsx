import { useState } from "react";
import { Copy, Pause, Pencil, Play, Plus } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import AdEditorDialog from "@/components/trafego/AdEditorDialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { brl } from "@/lib/format";
import { slugify } from "@/lib/tracking";
import { cn } from "@/lib/utils";

const STATUS_META = {
  rascunho: { label: "Rascunho", className: "bg-slate-100 text-slate-500" },
  ativo: { label: "Ativo", className: "bg-emerald-50 text-emerald-600" },
  pausado: { label: "Pausado", className: "bg-amber-50 text-amber-600" },
  concluido: { label: "Concluído", className: "bg-sky-50 text-sky-600" },
};

const PLATFORM_LABEL = { meta: "Meta Ads", google: "Google" };

export default function AdsList({ campaigns, loading, city, onChanged }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const toggle = async (campaign) => {
    const next = campaign.status === "ativo" ? "pausado" : "ativo";
    await base44.entities.Campaign.update(campaign.id, { status: next });
    toast.success(next === "ativo" ? "Anúncio ativado" : "Anúncio pausado");
    onChanged();
  };

  const duplicate = async (campaign) => {
    await base44.entities.Campaign.create({
      kind: "trafego",
      name: `${campaign.name} (cópia)`,
      status: "rascunho",
      platform: campaign.platform || "meta",
      budget: campaign.budget,
      headline: campaign.headline,
      primary_text: campaign.primary_text,
      cta: campaign.cta,
      media_url: campaign.media_url,
      destination: campaign.destination || "cardapio",
      utm_source: campaign.utm_source || campaign.platform,
      utm_medium: "cpc",
      utm_campaign: slugify(`${campaign.utm_campaign || campaign.name}-copia`),
      geo_radius: campaign.geo_radius,
      geo_city: campaign.geo_city,
      product_name: campaign.product_name,
    });
    toast.success("Anúncio duplicado como rascunho");
    onChanged();
  };

  const edit = (campaign) => {
    setEditing(campaign || null);
    setOpen(true);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-[14px] font-bold text-slate-900">Seus anúncios</h2>
          <p className="text-[11.5px] text-slate-400">Pause, ative, edite ou duplique cada campanha</p>
        </div>
        <button
          type="button"
          onClick={() => edit(null)}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#D4AF37] bg-[#111111] px-3 text-[12px] font-bold text-[#FACC15] transition hover:bg-[#1c1c1c]"
        >
          <Plus className="h-3.5 w-3.5" />
          Novo anúncio
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
              <TableHead className="text-[10.5px] uppercase tracking-wide">Anúncio</TableHead>
              <TableHead className="text-[10.5px] uppercase tracking-wide">Verba</TableHead>
              <TableHead className="text-[10.5px] uppercase tracking-wide">Cliques / Pedidos</TableHead>
              <TableHead className="text-[10.5px] uppercase tracking-wide">ROAS</TableHead>
              <TableHead className="text-[10.5px] uppercase tracking-wide">CPA</TableHead>
              <TableHead className="text-[10.5px] uppercase tracking-wide">Status</TableHead>
              <TableHead className="text-right text-[10.5px] uppercase tracking-wide">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-[12.5px] text-slate-400">
                  Carregando anúncios...
                </TableCell>
              </TableRow>
            )}
            {!loading && campaigns.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-[12.5px] text-slate-400">
                  Nenhum anúncio ainda. Gere variações com o Anderson no criador com IA.
                </TableCell>
              </TableRow>
            )}
            {campaigns.map((campaign) => {
              const status = STATUS_META[campaign.status] ?? STATUS_META.rascunho;
              return (
                <TableRow key={campaign.id}>
                  <TableCell>
                    <p className="text-[12.5px] font-semibold text-slate-800">{campaign.name}</p>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                      {PLATFORM_LABEL[campaign.platform] || "Meta Ads"} ·{" "}
                      {campaign.destination === "whatsapp" ? "WhatsApp da Vick" : "Cardápio digital"}
                      {campaign.geo_radius ? ` · ${campaign.geo_radius} km` : ""}
                    </p>
                  </TableCell>
                  <TableCell className="text-[12px] text-slate-600">
                    {campaign.budget ? `${brl(campaign.budget)}/dia` : "—"}
                  </TableCell>
                  <TableCell className="text-[12px] text-slate-600">
                    {campaign.clicks} / {campaign.orders}
                  </TableCell>
                  <TableCell className="text-[12px] font-semibold text-slate-700">
                    {campaign.spend ? `${campaign.roas.toFixed(2)}x` : "—"}
                  </TableCell>
                  <TableCell className="text-[12px] text-slate-600">
                    {campaign.orders ? brl(campaign.cpa) : "—"}
                  </TableCell>
                  <TableCell>
                    <span className={cn("inline-flex rounded-full px-2 py-1 text-[11px] font-bold", status.className)}>
                      {status.label}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => toggle(campaign)}
                        aria-label={campaign.status === "ativo" ? "Pausar anúncio" : "Ativar anúncio"}
                        className="inline-flex h-7 items-center gap-1 rounded-lg border border-border px-2 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        {campaign.status === "ativo" ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                        {campaign.status === "ativo" ? "Pausar" : "Ativar"}
                      </button>
                      <button
                        type="button"
                        onClick={() => edit(campaign)}
                        aria-label="Editar anúncio"
                        className="grid h-7 w-7 place-items-center rounded-lg border border-border text-slate-500 hover:bg-slate-50"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicate(campaign)}
                        aria-label="Duplicar anúncio"
                        className="grid h-7 w-7 place-items-center rounded-lg border border-border text-slate-500 hover:bg-slate-50"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <AdEditorDialog
        open={open}
        onOpenChange={setOpen}
        campaign={editing}
        city={city}
        onSaved={onChanged}
      />
    </div>
  );
}