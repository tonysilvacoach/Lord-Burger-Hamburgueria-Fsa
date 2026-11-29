import { createFileRoute } from "@tanstack/react-router";
import ConfigForm from "@/components/settings/ConfigForm";

export const Route = createFileRoute("/_authed/financeiro/configuracoes")({
  head: () => ({ meta: [{ title: "Financeiro · Configurações" }] }),
  component: FinanceiroConfigPage,
});

const FIELDS = [
  {
    key: "finance_close_day",
    label: "Dia de fechamento",
    type: "number",
    hint: "Dia do mês em que o caixa é fechado",
    default: 1,
  },
  {
    key: "finance_fee_percent",
    label: "Taxa de pagamento (%)",
    type: "number",
    hint: "Percentual descontado das vendas no DRE",
    default: 2.99,
  },
  {
    key: "finance_include_delivery",
    label: "Incluir taxa de entrega no faturamento",
    type: "switch",
    hint: "Quando desligado, só o valor dos itens entra na receita",
    default: true,
  },
  {
    key: "pix_key",
    label: "Chave Pix para recebimentos",
    type: "text",
    placeholder: "CNPJ, e-mail ou telefone",
    default: "",
  },
];

function FinanceiroConfigPage() {
  return (
    <div className="mx-auto max-w-[760px] space-y-4 px-4 py-5 lg:px-6">
      <ConfigForm
        title="Configurações financeiras"
        description="Fechamento de caixa, taxas e recebimentos"
        fields={FIELDS}
      />
    </div>
  );
}