import { createFileRoute } from "@tanstack/react-router";
import ConfigForm from "@/components/settings/ConfigForm";

export const Route = createFileRoute("/_authed/loja/nota-fiscal")({
  head: () => ({ meta: [{ title: "Administrar loja · Nota fiscal" }] }),
  component: NotaFiscalPage,
});

const FIELDS = [
  {
    key: "nfe_enabled",
    label: "Emitir nota fiscal",
    type: "switch",
    hint: "Emite NFC-e para os pedidos da loja",
    default: false,
  },
  {
    key: "nfe_auto",
    label: "Emissão automática",
    type: "switch",
    hint: "Emite a nota assim que o pedido é concluído",
    default: false,
  },
  { key: "nfe_cnpj", label: "CNPJ", type: "text", placeholder: "00.000.000/0000-00", default: "" },
  { key: "nfe_ie", label: "Inscrição estadual", type: "text", placeholder: "000.000.000.000", default: "" },
  {
    key: "nfe_regime",
    label: "Regime tributário",
    type: "select",
    options: [
      { value: "mei", label: "MEI" },
      { value: "simples", label: "Simples Nacional" },
      { value: "presumido", label: "Lucro Presumido" },
      { value: "real", label: "Lucro Real" },
    ],
    default: "simples",
  },
  { key: "nfe_series", label: "Série da nota", type: "text", default: "1" },
];

function NotaFiscalPage() {
  return (
    <div className="mx-auto max-w-[760px] space-y-4 px-4 py-5 lg:px-6">
      <ConfigForm
        title="Nota fiscal"
        description="Dados fiscais usados na emissão automática"
        fields={FIELDS}
      />
    </div>
  );
}