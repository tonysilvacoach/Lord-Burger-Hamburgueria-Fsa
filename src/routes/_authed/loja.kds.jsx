import { createFileRoute, Link } from "@tanstack/react-router";
import { ChefHat } from "lucide-react";
import ConfigForm from "@/components/settings/ConfigForm";

export const Route = createFileRoute("/_authed/loja/kds")({
  head: () => ({ meta: [{ title: "Administrar loja · KDS" }] }),
  component: KdsConfigPage,
});

const FIELDS = [
  {
    key: "kds_sound",
    label: "Alerta sonoro",
    type: "switch",
    hint: "Toca um aviso quando um pedido entra na cozinha",
    default: true,
  },
  {
    key: "kds_auto_advance",
    label: "Avançar automaticamente",
    type: "switch",
    hint: "Move o pedido para pronto ao fim do tempo de preparo",
    default: false,
  },
  {
    key: "kds_show_notes",
    label: "Mostrar observações",
    type: "switch",
    hint: "Exibe as observações do cliente no cartão da cozinha",
    default: true,
  },
  {
    key: "kds_warn_minutes",
    label: "Alerta de atraso (min)",
    type: "number",
    hint: "Pedidos acima desse tempo ficam destacados",
    default: 15,
  },
];

function KdsConfigPage() {
  return (
    <div className="mx-auto max-w-[760px] space-y-4 px-4 py-5 lg:px-6">
      <ConfigForm
        title="Configurações do KDS"
        description="Como a tela da cozinha se comporta"
        fields={FIELDS}
      />

      <Link
        to="/cozinha"
        className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-card transition hover:border-primary/40"
      >
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-50 text-orange-500">
            <ChefHat className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[12.5px] font-semibold text-slate-800">Abrir a cozinha (KDS)</p>
            <p className="text-[11px] text-slate-400">Tela operacional para a equipe da cozinha</p>
          </div>
        </div>
        <span className="text-[12px] font-semibold text-orange-600">Abrir</span>
      </Link>
    </div>
  );
}