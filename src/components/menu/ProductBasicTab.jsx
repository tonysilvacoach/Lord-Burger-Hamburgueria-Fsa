import { useRef, useState } from "react";
import { ImagePlus, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Image } from "@/components/ui/image";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

const RULES = [
  { value: "maior_valor", label: "Maior valor", hint: "Cobra pelo sabor mais caro" },
  { value: "media", label: "Média", hint: "Média entre os sabores" },
];

export default function ProductBasicTab({ form, onChange, categories }) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  const options = [...new Set([...categories, form.category].filter(Boolean))];

  const upload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      onChange("image_url", file_url);
    } catch (error) {
      toast.error("Não foi possível enviar a imagem.");
    }
    setUploading(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="h-[92px] w-[92px] shrink-0 overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50">
          {form.image_url ? (
            <Image src={form.image_url} alt="Foto do produto" className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full w-full place-items-center text-slate-300">
              <ImagePlus className="h-6 w-6" />
            </div>
          )}
        </div>
        <div className="space-y-1.5">
          <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={upload} />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-white px-2.5 text-[12px] font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
          >
            <Upload className="h-3.5 w-3.5" />
            {uploading ? "Enviando..." : form.image_url ? "Trocar foto" : "Enviar foto"}
          </button>
          {form.image_url && (
            <button
              type="button"
              onClick={() => onChange("image_url", "")}
              className="flex items-center gap-1 text-[11px] font-semibold text-red-500 hover:text-red-600"
            >
              <X className="h-3 w-3" />
              Remover foto
            </button>
          )}
          <p className="text-[10.5px] text-slate-400">JPG ou PNG até 5 MB</p>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="p-name">Nome do produto</Label>
        <Input id="p-name" value={form.name} onChange={(event) => onChange("name", event.target.value)} placeholder="Smash Duplo Bacon" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="p-description">Descrição</Label>
        <Textarea
          id="p-description"
          rows={3}
          value={form.description || ""}
          onChange={(event) => onChange("description", event.target.value)}
          placeholder="Pão brioche, dois blends de 90g, cheddar e bacon crocante"
          className="resize-none rounded-xl text-[13px]"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="p-price">Preço base (R$)</Label>
          <Input id="p-price" value={form.price} onChange={(event) => onChange("price", event.target.value)} placeholder="42,00" inputMode="decimal" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="p-promo">Preço promocional (R$)</Label>
          <Input
            id="p-promo"
            value={form.promo_price}
            onChange={(event) => onChange("promo_price", event.target.value)}
            placeholder="36,90"
            inputMode="decimal"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="p-category">Categoria</Label>
          <Select value={form.category} onValueChange={(value) => onChange("category", value)}>
            <SelectTrigger id="p-category" className="h-9 rounded-xl text-[13px]">
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              {options.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="p-badge">Selo no cardápio</Label>
          <Select value={form.badge || "none"} onValueChange={(value) => onChange("badge", value === "none" ? "" : value)}>
            <SelectTrigger id="p-badge" className="h-9 rounded-xl text-[13px]">
              <SelectValue placeholder="Sem selo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Sem selo</SelectItem>
              <SelectItem value="recomendado">Recomendado</SelectItem>
              <SelectItem value="novidade">Novidade</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="p-pdv">Código PDV</Label>
          <Input
            id="p-pdv"
            value={form.pdv_code}
            onChange={(event) => onChange("pdv_code", event.target.value)}
            placeholder="BRG-014"
          />
        </div>
      </div>

      <div className="rounded-xl border border-border p-3.5">
        <label className="flex cursor-pointer items-start gap-2.5">
          <Checkbox
            checked={Boolean(form.fractionable)}
            onCheckedChange={(value) => onChange("fractionable", Boolean(value))}
            className="mt-0.5"
          />
          <span>
            <span className="block text-[12.5px] font-semibold text-slate-800">Produto Fracionado (Pizza Meio a Meio)</span>
            <span className="block text-[11px] text-slate-400">Permite montar o item com dois sabores diferentes.</span>
          </span>
        </label>

        {form.fractionable && (
          <div className="mt-3 border-t border-slate-100 pt-3">
            <p className="mb-2 text-[10.5px] font-bold uppercase tracking-wide text-slate-400">Regra de cobrança</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {RULES.map((rule) => (
                <button
                  key={rule.value}
                  type="button"
                  onClick={() => onChange("fraction_rule", rule.value)}
                  className={cn(
                    "rounded-xl border px-3 py-2 text-left transition",
                    form.fraction_rule === rule.value
                      ? "border-primary bg-primary/5"
                      : "border-border bg-white hover:border-slate-300",
                  )}
                >
                  <span className="block text-[12px] font-bold text-slate-800">{rule.label}</span>
                  <span className="block text-[10.5px] text-slate-400">{rule.hint}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}