import { Pencil, Trash2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { brl } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function ZoneTable({ zones, onToggle, onDelete, onEdit }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
            <TableHead className="text-[11px] uppercase tracking-wide">Região</TableHead>
            <TableHead className="text-[11px] uppercase tracking-wide">Taxa</TableHead>
            <TableHead className="text-[11px] uppercase tracking-wide">Tempo estimado</TableHead>
            <TableHead className="text-[11px] uppercase tracking-wide">Pedido mínimo</TableHead>
            <TableHead className="text-[11px] uppercase tracking-wide">Status</TableHead>
            <TableHead className="text-right text-[11px] uppercase tracking-wide">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {zones.map((zone) => (
            <TableRow key={zone.id}>
              <TableCell>
                <p className="text-[12.5px] font-semibold text-slate-900">{zone.name}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">{zone.neighborhoods || "Sem bairros definidos"}</p>
              </TableCell>
              <TableCell>
                <span
                  className={cn(
                    "text-[12.5px] font-bold",
                    Number(zone.fee) > 0 ? "text-slate-900" : "text-emerald-600",
                  )}
                >
                  {Number(zone.fee) > 0 ? brl(zone.fee) : "Grátis"}
                </span>
              </TableCell>
              <TableCell className="text-[12px] font-semibold text-slate-600">
                {zone.eta_min || 30}–{zone.eta_max || 45} min
              </TableCell>
              <TableCell className="text-[12px] text-slate-600">{brl(zone.min_order || 0)}</TableCell>
              <TableCell>
                <div className="flex items-center gap-1.5">
                  <Switch checked={Boolean(zone.active)} onCheckedChange={(value) => onToggle(zone, value)} />
                  <span className={cn("text-[11px] font-semibold", zone.active ? "text-emerald-600" : "text-slate-400")}>
                    {zone.active ? "Ativa" : "Pausada"}
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(zone)}
                    aria-label="Editar zona"
                    className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(zone)}
                    aria-label="Excluir zona"
                    className="grid h-7 w-7 place-items-center rounded-lg text-slate-300 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}