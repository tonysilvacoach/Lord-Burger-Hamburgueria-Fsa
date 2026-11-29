import { useEffect, useState } from "react";
import { MapPin, Save } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const FIELDS = [
  { key: "address_zip", label: "CEP", placeholder: "73800-000" },
  { key: "address_street", label: "Rua / logradouro", placeholder: "Rua, avenida, quadra e lote" },
  { key: "address_number", label: "Número", placeholder: "123" },
  { key: "address_complement", label: "Complemento", placeholder: "Sala, loja, ponto de referência interna" },
  { key: "address_district", label: "Bairro", placeholder: "Centro" },
  { key: "city", label: "Cidade", placeholder: "Formosa" },
  { key: "state", label: "Estado (UF)", placeholder: "GO" },
  { key: "address_reference", label: "Ponto de referência", placeholder: "Ao lado da praça central" },
  { key: "lat", label: "Latitude", placeholder: "-15,537" },
  { key: "lng", label: "Longitude", placeholder: "-47,334" },
  { key: "service_radius", label: "Raio de atendimento (km)", placeholder: "5" },
];

export default function AddressPanel({ config, save }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!config || form) return;
    setForm({
      address_zip: config.address_zip || "",
      address_street: config.address_street || config.address || "",
      address_number: config.address_number || "",
      address_complement: config.address_complement || "",
      address_district: config.address_district || "",
      city: config.city || "Formosa",
      state: config.state || "GO",
      address_reference: config.address_reference || "",
      lat: config.lat ? String(config.lat).replace(".", ",") : "",
      lng: config.lng ? String(config.lng).replace(".", ",") : "",
      service_radius: String(config.service_radius ?? config.geo_radius ?? 5),
    });
  }, [config, form]);

  if (!form) return null;

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));
  const toNumber = (value) => Number(String(value || "").replace(",", ".")) || 0;

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const line = [form.address_street.trim(), form.address_number.trim()].filter(Boolean).join(", ");
      const full = [line, form.address_complement.trim(), form.address_district.trim()].filter(Boolean).join(" - ");
      await save({
        ...form,
        address: full,
        lat: toNumber(form.lat),
        lng: toNumber(form.lng),
        service_radius: toNumber(form.service_radius),
        geo_radius: toNumber(form.service_radius) || 5,
      });
      toast.success("Endereço atualizado");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-slate-50 px-3 py-2.5">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8a6d1f]" />
        <p className="text-[11.5px] leading-relaxed text-slate-500">
          Este endereço aparece no cardápio digital, nas áreas de entrega e na segmentação dos anúncios. O raio de
          atendimento também define o alcance padrão do tráfego pago.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {FIELDS.map((field) => (
          <div key={field.key} className="space-y-1.5">
            <Label htmlFor={`address-${field.key}`}>{field.label}</Label>
            <Input
              id={`address-${field.key}`}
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
        {saving ? "Salvando..." : "Salvar endereço"}
      </button>
    </form>
  );
}