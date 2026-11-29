import { createFileRoute } from "@tanstack/react-router";
import ConfigForm from "@/components/settings/ConfigForm";

export const Route = createFileRoute("/_authed/motoboys/configuracoes")({
  head: () => ({ meta: [{ title: "Motoboys · Configurações" }] }),
  component: MotoboysConfigPage,
});

const FIELDS = [
  {
    key: "courier_auto_assign",
    label: "Atribuir entregador automaticamente",
    type: "switch",
    hint: "Escolhe o entregador ativo mais próximo quando o pedido fica pronto",
    default: true,
  },
  {
    key: "courier_default_fee",
    label: "Valor padrão por entrega (R$)",
    type: "number",
    hint: "Aplicado a novos entregadores",
    default: 6,
  },
  {
    key: "courier_max_distance",
    label: "Distância máxima (km)",
    type: "number",
    hint: "Entregas acima disso precisam de liberação manual",
    default: 8,
  },
  {
    key: "courier_payment_mode",
    label: "Periodicidade do repasse",
    type: "select",
    options: [
      { value: "por_entrega", label: "Por entrega" },
      { value: "diaria", label: "Diária" },
      { value: "semanal", label: "Semanal" },
    ],
    default: "por_entrega",
  },
];

function MotoboysConfigPage() {
  return (
    <div className="mx-auto max-w-[760px] space-y-4 px-4 py-5 lg:px-6">
      <ConfigForm
        title="Configurações de entrega"
        description="Como os pedidos são distribuídos para a equipe"
        fields={FIELDS}
      />
    </div>
  );
}