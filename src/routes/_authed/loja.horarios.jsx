import { createFileRoute } from "@tanstack/react-router";
import ConfigForm from "@/components/settings/ConfigForm";

export const Route = createFileRoute("/_authed/loja/horarios")({
  head: () => ({ meta: [{ title: "Administrar loja · Horários" }] }),
  component: HorariosPage,
});

const FIELDS = [
  {
    key: "open_now",
    label: "Loja aberta agora",
    type: "switch",
    hint: "Pause a loja para parar de receber pedidos sem fechar o cardápio",
    default: true,
  },
  { key: "open_from", label: "Abre às", type: "time", default: "18:00" },
  { key: "open_to", label: "Fecha às", type: "time", default: "23:30" },
  {
    key: "open_days",
    label: "Dias de funcionamento",
    type: "days",
    hint: "Dias em que a loja aceita pedidos",
  },
];

function HorariosPage() {
  return (
    <div className="mx-auto max-w-[760px] space-y-4 px-4 py-5 lg:px-6">
      <ConfigForm
        title="Horário de funcionamento"
        description="Quando a loja e o cardápio ficam disponíveis"
        fields={FIELDS}
      />
    </div>
  );
}