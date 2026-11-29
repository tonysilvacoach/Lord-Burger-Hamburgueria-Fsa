import { useEffect, useState } from "react";
import { Building2, Save } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const FIELDS = [
  { key: "company_legal_name", label: "Razão social", placeholder: "Lord Burger Alimentos LTDA" },
  { key: "company_trade_name", label: "Nome fantasia", placeholder: "Lord Burger" },
  { key: "company_doc", label: "CNPJ / CPF", placeholder: "00.000.000/0000-00" },
  { key: "company_ie", label: "Inscrição estadual", placeholder: "000.000.000.000" },
  { key: "company_phone", label: "Telefone / WhatsApp", placeholder: "(61) 9 9999-0000" },
  { key: "company_email", label: "E-mail", placeholder: "contato@lordburger.com.br" },
  { key: "company_responsible", label: "Responsável", placeholder: "Nome do responsável" },
];

export default function CompanyPanel({ config, save }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!config || form) return;
    setForm(
      FIELDS.reduce((acc, field) => ({ ...acc, [field.key]: config[field.key] || "" }), {}),
    );
  }, [config, form]);

  if (!form) return null;

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await save(form);
      toast.success("Dados da empresa salvos");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-slate-50 px-3 py-2.5">
        <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#8a6d1f]" />
        <p className="text-[11.5px] leading-relaxed text-slate-500">
          Dados cadastrais usados nos documentos da loja, nos cupons e no atendimento.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {FIELDS.map((field) => (
          <div key={field.key} className="space-y-1.5">
            <Label htmlFor={`company-${field.key}`}>{field.label}</Label>
            <Input
              id={`company-${field.key}`}
              value={form[field.key]}
              onChange={set(field.key)}
              placeholder={field.placeholder}
            />
          </div>
        ))}
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-primary-foreground shadow-sm shadow-orange-500/25 transition hover:bg-orange-600 disabled:opacity-60"
      >
        <Save className="h-3.5 w-3.5" />
        {saving ? "Salvando..." : "Salvar dados da empresa"}
      </button>
    </form>
  );
}