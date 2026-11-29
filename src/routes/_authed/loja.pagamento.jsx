import { createFileRoute } from "@tanstack/react-router";
import ConfigForm from "@/components/settings/ConfigForm";

export const Route = createFileRoute("/_authed/loja/pagamento")({
  head: () => ({ meta: [{ title: "Administrar loja · Pagamento" }] }),
  component: PagamentoPage,
});

const FIELDS = [
  {
    key: "payment_pix",
    label: "Pix",
    type: "switch",
    hint: "Confirmação instantânea no checkout",
    default: true,
  },
  {
    key: "payment_card",
    label: "Cartão na entrega",
    type: "switch",
    hint: "Maquininha com o entregador",
    default: true,
  },
  {
    key: "payment_cash",
    label: "Dinheiro",
    type: "switch",
    hint: "Com opção de troco no pedido",
    default: true,
  },
  {
    key: "online_payment",
    label: "Pagamento online",
    type: "switch",
    hint: "Cliente paga antes de o pedido sair",
    default: false,
  },
  {
    key: "pix_key",
    label: "Chave Pix da loja",
    type: "text",
    placeholder: "CNPJ, e-mail ou telefone",
    default: "",
  },
  {
    key: "card_fee",
    label: "Taxa da maquininha (%)",
    type: "number",
    hint: "Usada para calcular o líquido recebido",
    default: 0,
  },
];

function PagamentoPage() {
  return (
    <div className="mx-auto max-w-[760px] space-y-4 px-4 py-5 lg:px-6">
      <ConfigForm
        title="Formas de pagamento"
        description="O que o cliente pode escolher no checkout"
        fields={FIELDS}
      />
    </div>
  );
}