import { createFileRoute } from "@tanstack/react-router";
import ConfigForm from "@/components/settings/ConfigForm";
import AtendimentoTabs from "@/components/atendimento/AtendimentoTabs";

export const Route = createFileRoute("/_authed/atendimento/notificacoes")({
  head: () => ({ meta: [{ title: "Atendimento · Notificações" }] }),
  component: NotificacoesPage,
});

const FIELDS = [
  {
    key: "notify_new_order",
    label: "Novo pedido",
    type: "switch",
    hint: "Avisa no painel e no som assim que um pedido entra",
    default: true,
  },
  {
    key: "notify_status",
    label: "Mudança de status",
    type: "switch",
    hint: "Avisa quando o pedido avança de etapa",
    default: true,
  },
  {
    key: "notify_daily",
    label: "Resumo diário",
    type: "switch",
    hint: "Envia o fechamento do dia com faturamento e pedidos",
    default: false,
  },
  {
    key: "notify_phone",
    label: "WhatsApp para alertas",
    type: "text",
    placeholder: "(61) 9 9999-0000",
    hint: "Número que recebe os avisos críticos da operação",
    default: "",
  },
];

function NotificacoesPage() {
  return (
    <div className="mx-auto max-w-[760px] space-y-4 px-4 py-5 lg:px-6">
      <AtendimentoTabs />
      <ConfigForm
        title="Notificações da operação"
        description="Escolha o que a loja avisa e para onde"
        fields={FIELDS}
      />
    </div>
  );
}