import { createFileRoute } from "@tanstack/react-router";
import FixedCostsPanel from "@/components/finance/FixedCostsPanel";

export const Route = createFileRoute("/_authed/loja/custos-fixos")({
  head: () => ({ meta: [{ title: "Administrar loja · Custos fixos" }] }),
  component: LojaCustosPage,
});

function LojaCustosPage() {
  return (
    <div className="mx-auto max-w-[1180px] space-y-4 px-4 py-5 lg:px-6">
      <FixedCostsPanel description="Aluguel, folha, software e demais despesas mensais" />
    </div>
  );
}