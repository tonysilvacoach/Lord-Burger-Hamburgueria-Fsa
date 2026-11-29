import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { ChefHat } from "lucide-react";
import ConfigForm from "@/components/settings/ConfigForm";

export const Route = createFileRoute("/_authed/loja/pedidos")({
  head: () => ({ meta: [{ title: "Administrar loja · Pedidos" }] }),
  component: PedidosConfigPage,
});

const FIELDS = [
  {
    key: "accept_orders",
    label: "Aceitar novos pedidos",
    type: "switch",
    hint: "Desligue para pausar a entrada de pedidos sem fechar a loja",
    default: true,
  },
  {
    key: "order_delivery",
    label: "Entrega",
    type: "switch",
    hint: "Cliente recebe no endereço informado",
    default: true,
  },
  {
    key: "order_pickup",
    label: "Retirada no balcão",
    type: "switch",
    hint: "Cliente busca o pedido na loja",
    default: true,
  },
  {
    key: "order_counter",
    label: "Consumo no local",
    type: "switch",
    hint: "Pedidos feitos e consumidos na loja",
    default: true,
  },
  {
    key: "min_order",
    label: "Pedido mínimo (R$)",
    type: "number",
    default: 25,
  },
  {
    key: "avg_prep_time",
    label: "Tempo médio de preparo (min)",
    type: "number",
    hint: "Usado para estimar o prazo mostrado ao cliente",
    default: 28,
  },
];

function PedidosConfigPage() {
  return (
    <div className="mx-auto max-w-[760px] space-y-4 px-4 py-5 lg:px-6">
      <ConfigForm title="Regras de pedidos" description="Como a loja recebe e opera os pedidos" fields={FIELDS} />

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
            <p className="text-[11px] text-slate-400">Acompanhe o preparo em tempo real</p>
          </div>
        </div>
        <span className="text-[12px] font-semibold text-orange-600">Abrir</span>
      </Link>
    </div>
  );
}