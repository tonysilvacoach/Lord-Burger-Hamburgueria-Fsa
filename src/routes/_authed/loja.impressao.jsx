import { createFileRoute } from "@tanstack/react-router";
import { Printer } from "lucide-react";
import ConfigForm from "@/components/settings/ConfigForm";
import useStoreConfig from "@/lib/storeConfig";
import { printReceipt } from "@/lib/printReceipt";

export const Route = createFileRoute("/_authed/loja/impressao")({
  head: () => ({ meta: [{ title: "Administrar loja · Impressão" }] }),
  component: ImpressaoPage,
});

const FIELDS = [
  { key: "printer_name", label: "Nome da impressora", type: "text", placeholder: "Cozinha", default: "Cozinha" },
  {
    key: "print_width",
    label: "Largura do papel",
    type: "select",
    options: [
      { value: "58", label: "58 mm" },
      { value: "80", label: "80 mm" },
    ],
    default: "80",
  },
  {
    key: "auto_print",
    label: "Imprimir automaticamente",
    type: "switch",
    hint: "Imprime a via da cozinha assim que o pedido é aceito",
    default: true,
  },
  {
    key: "print_coupon",
    label: "Imprimir cupom do cliente",
    type: "switch",
    hint: "Segunda via com valores para entregar ao cliente",
    default: true,
  },
];

const sampleOrder = () => ({
  number: 9999,
  customer_name: "Teste de impressão",
  phone: "(61) 9 9999-0000",
  channel: "balcao",
  placed_at: new Date().toISOString(),
  items: [{ name: "Smash Duplo", qty: 1, unit_price: 32.9, addons: [{ name: "Bacon extra", price: 4 }] }],
  delivery_fee: 0,
  payment_method: "pix",
  payment_status: "pago",
  note: "Sem cebola",
});

function ImpressaoPage() {
  const { config } = useStoreConfig();

  return (
    <div className="mx-auto max-w-[760px] space-y-4 px-4 py-5 lg:px-6">
      <ConfigForm
        title="Impressão de pedidos"
        description="Como as vias saem na impressora térmica"
        fields={FIELDS}
      />

      <button
        type="button"
        onClick={() => printReceipt(sampleOrder(), config?.store_name || "ChefFlow Burger")}
        className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-white px-4 text-[12.5px] font-semibold text-slate-700 transition hover:bg-slate-50"
      >
        <Printer className="h-4 w-4 text-slate-400" />
        Imprimir pedido de teste
      </button>
    </div>
  );
}