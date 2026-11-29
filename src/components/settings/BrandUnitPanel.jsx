import { useRef, useState } from "react";
import { ImagePlus, Loader2, Store, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ImageCropDialog from "@/components/settings/ImageCropDialog";

const FIELDS = [
  { key: "brand_name", label: "Nome da marca", placeholder: "Lord Burger" },
  { key: "brand_phrase", label: "Como os clientes falam da marca", placeholder: "Vou no Lord Burger" },
  { key: "unit_name", label: "Nome da unidade", placeholder: "Lord Burger · Centro" },
  { key: "menu_slug", label: "Link do cardápio", placeholder: "lord-burger", prefix: "/" },
];

export default function BrandUnitPanel({ config, save }) {
  const [draft, setDraft] = useState({});
  const [crop, setCrop] = useState(null);
  const [uploading, setUploading] = useState("");
  const [saving, setSaving] = useState(false);
  const bannerInput = useRef(null);
  const logoInput = useRef(null);

  const banner = config?.banner_url || "";
  const logo = config?.logo_url || "";
  const valueOf = (key) => (draft[key] !== undefined ? draft[key] : config?.[key] || "");

  const pick = (kind) => (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Escolha um arquivo JPG, PNG ou WEBP");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setCrop({ kind, src: reader.result });
    reader.readAsDataURL(file);
  };

  const applyCrop = async (blob) => {
    if (!crop) return;
    const kind = crop.kind;
    setUploading(kind);
    try {
      const file = new File([blob], `${kind}-${Date.now()}.jpg`, { type: "image/jpeg" });
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      await save({ [kind === "banner" ? "banner_url" : "logo_url"]: file_url });
      toast.success(kind === "banner" ? "Banner atualizado" : "Logo atualizado");
      setCrop(null);
    } catch {
      toast.error("Não foi possível enviar a imagem");
    } finally {
      setUploading("");
    }
  };

  const remove = async (kind) => {
    await save({ [kind === "banner" ? "banner_url" : "logo_url"]: "" });
    toast.success(kind === "banner" ? "Banner removido" : "Logo removido");
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {};
      FIELDS.forEach((field) => {
        payload[field.key] = valueOf(field.key);
      });
      await save(payload);
      setDraft({});
      toast.success("Marca e unidade atualizadas");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <div className="relative aspect-[3/1] w-full overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50">
          {banner ? (
            <Image src={banner} fittingType="fill" className="h-full w-full" />
          ) : (
            <button
              type="button"
              onClick={() => bannerInput.current?.click()}
              className="grid h-full w-full place-items-center gap-1 text-slate-400 transition hover:bg-slate-100"
            >
              <span className="grid place-items-center gap-1">
                <ImagePlus className="mx-auto h-5 w-5" />
                <span className="text-[12px] font-semibold">Enviar banner largo</span>
                <span className="text-[11px] text-slate-400">Proporção 3:1 · topo do cardápio</span>
              </span>
            </button>
          )}

          {banner && (
            <>
              <button
                type="button"
                onClick={() => remove("banner")}
                title="Excluir banner"
                className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-slate-900/70 text-white transition hover:bg-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => bannerInput.current?.click()}
                className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-lg bg-slate-900/70 px-2.5 py-1.5 text-[11.5px] font-bold text-white transition hover:bg-slate-900"
              >
                {uploading === "banner" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                Substituir banner
              </button>
            </>
          )}
        </div>

        <div className="-mt-10 ml-4 flex items-end gap-3">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border-4 border-white bg-slate-100 shadow-sm">
            {logo ? (
              <Image src={logo} fittingType="fill" className="h-full w-full" />
            ) : (
              <span className="grid h-full w-full place-items-center text-slate-300">
                <Store className="h-6 w-6" />
              </span>
            )}
            {logo && (
              <button
                type="button"
                onClick={() => remove("logo")}
                title="Excluir logo"
                className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-slate-900/70 text-white transition hover:bg-red-600"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => logoInput.current?.click()}
            className="mb-1 inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-white px-2.5 text-[11.5px] font-bold text-slate-600 transition hover:bg-slate-50"
          >
            {uploading === "logo" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            {logo ? "Substituir logo" : "Enviar logo"}
          </button>
        </div>

        <p className="mt-2 text-[11px] text-slate-400">
          JPG, PNG ou WEBP. Depois de escolher, você ajusta o recorte: o logo quadrado e o banner largo, do topo do cardápio.
        </p>

        <input ref={bannerInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={pick("banner")} />
        <input ref={logoInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={pick("logo")} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {FIELDS.map((field) => (
          <div key={field.key} className="space-y-1.5">
            <Label htmlFor={`brand-${field.key}`}>{field.label}</Label>
            <div className="relative">
              {field.prefix && (
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[12px] text-slate-400">
                  {field.prefix}
                </span>
              )}
              <Input
                id={`brand-${field.key}`}
                value={valueOf(field.key)}
                placeholder={field.placeholder}
                onChange={(event) => setDraft((prev) => ({ ...prev, [field.key]: event.target.value }))}
                className={field.prefix ? "pl-6" : undefined}
              />
            </div>
          </div>
        ))}
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex h-9 items-center rounded-xl bg-primary px-4 text-[12.5px] font-bold text-primary-foreground shadow-sm shadow-orange-500/25 transition hover:bg-orange-600 disabled:opacity-60"
      >
        {saving ? "Salvando..." : "Salvar marca e unidade"}
      </button>

      <ImageCropDialog
        open={Boolean(crop)}
        src={crop?.src}
        aspect={crop?.kind === "logo" ? 1 : 3}
        title={crop?.kind === "logo" ? "Ajustar logo quadrado" : "Ajustar banner largo"}
        onCancel={() => setCrop(null)}
        onConfirm={applyCrop}
      />
    </form>
  );
}