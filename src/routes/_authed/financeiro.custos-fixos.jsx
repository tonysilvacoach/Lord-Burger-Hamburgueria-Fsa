import { createFileRoute } from "@tanstack/react-router";
import FixedCostsPanel from "@/components/finance/FixedCostsPanel";

export const Route = createFileRoute("/_authed/financeiro/custos-fixos")({
  head: () => ({ meta: [{ title: "Financeiro · Custos fixos" }] }),
  component: FinanceiroCustosPage,
});

function FinanceiroCustosPage() {
  return (
    <div className="mx-auto max-w-[1180px] space-y-4 px-4 py-5 lg:px-6">
      <FixedCostsPanel title="Custos fixos da operação" description="Base de cálculo do DRE e do resultado mensal" />
    </div>
  );
}