import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

const TYPES = [
  { value: "unica", label: "Opção Única", hint: "Cliente escolhe 1 item (radio)" },
  { value: "multipla", label: "Múltipla Escolha", hint: "Cliente marca vários (checkbox)" },
  { value: "somavel", label: "Somável", hint: "Contador + e - por item" },
];

const newGroup = () => ({
  name: "",
  type: "unica",
  min: 0,
  max: 1,
  required: false,
  items: [{ name: "", price: "", active: true }],
});

export default function OptionGroupsTab({ groups, onChange }) {
  const patchGroup = (index, patch) =>
    onChange(groups.map((group, i) => (i === index ? { ...group, ...patch } : group)));

  const patchItem = (groupIndex, itemIndex, patch) =>
    onChange(
      groups.map((group, i) =>
        i === groupIndex
          ? { ...group, items: group.items.map((item, j) => (j === itemIndex ? { ...item, ...patch } : item)) }
          : group,
      ),
    );

  const addItem = (groupIndex) =>
    patchGroup(groupIndex, { items: [...groups[groupIndex].items, { name: "", price: "", active: true }] });

  const removeItem = (groupIndex, itemIndex) =>
    patchGroup(groupIndex, { items: groups[groupIndex].items.filter((_, j) => j !== itemIndex) });

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-heading text-[13.5px] font-bold text-slate-900">Complementos e adicionais</h3>
          <p className="mt-0.5 text-[11.5px] text-slate-400">
            Crie grupos com regras de escolha, obrigatoriedade e limite de itens.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChange([...groups, newGroup()])}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-primary px-2.5 text-[12px] font-bold text-primary-foreground shadow-sm shadow-orange-500/25 transition hover:bg-orange-600"
        >
          <Plus className="h-3.5 w-3.5" />
          Novo Grupo
        </button>
      </div>

      {groups.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center">
          <p className="text-[12.5px] font-semibold text-slate-600">Nenhum adicional configurado</p>
          <p className="mt-1 text-[11.5px] text-slate-400">Ex.: “Escolha o ponto da carne” ou “Adicionais extras”.</p>
        </div>
      )}

      {groups.map((group, groupIndex) => (
        <div key={groupIndex} className="rounded-xl border border-border bg-white p-3.5">
          <div className="flex items-center gap-2">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-slate-900 text-[10.5px] font-bold text-white">
              {groupIndex + 1}
            </span>
            <Input
              value={group.name}
              onChange={(event) => patchGroup(groupIndex, { name: event.target.value })}
              placeholder="Nome do grupo (ex.: Escolha o Ponto da Carne)"
              className="h-8 flex-1 text-[12.5px]"
            />
            <button
              type="button"
              onClick={() => onChange(groups.filter((_, i) => i !== groupIndex))}
              aria-label="Remover grupo"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-4">
            <div className="space-y-1 sm:col-span-2">
              <Label className="text-[11px]">Tipo de seleção</Label>
              <Select value={group.type} onValueChange={(value) => patchGroup(groupIndex, { type: value })}>
                <SelectTrigger className="h-8 rounded-lg text-[12px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-[11px]">Mín. obrigatório</Label>
              <Input
                type="number"
                min={0}
                value={group.min}
                onChange={(event) => patchGroup(groupIndex, { min: Number(event.target.value) })}
                className="h-8 text-[12px]"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px]">Máx. permitido</Label>
              <Input
                type="number"
                min={1}
                value={group.max}
                onChange={(event) => patchGroup(groupIndex, { max: Number(event.target.value) })}
                className="h-8 text-[12px]"
              />
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5">
            <div>
              <p className="text-[11.5px] font-semibold text-slate-700">Obrigatório</p>
              <p className="text-[10.5px] text-slate-400">{TYPES.find((t) => t.value === group.type)?.hint}</p>
            </div>
            <Switch
              checked={Boolean(group.required)}
              onCheckedChange={(value) => patchGroup(groupIndex, { required: value, min: value ? Math.max(1, group.min) : 0 })}
              aria-label="Grupo obrigatório"
            />
          </div>

          <div className="mt-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="text-[10.5px] font-bold uppercase tracking-wide text-slate-400">Itens do grupo</p>
              <button
                type="button"
                onClick={() => addItem(groupIndex)}
                className="inline-flex items-center gap-1 text-[11.5px] font-bold text-primary hover:text-orange-600"
              >
                <Plus className="h-3 w-3" />
                Adicionar item
              </button>
            </div>

            {group.items.map((item, itemIndex) => (
              <div key={itemIndex} className="flex items-center gap-1.5 rounded-lg border border-slate-100 bg-slate-50/60 p-1.5">
                <Input
                  value={item.name}
                  onChange={(event) => patchItem(groupIndex, itemIndex, { name: event.target.value })}
                  placeholder="Item (ex.: Cheddar extra)"
                  className="h-7 flex-1 border-slate-200 bg-white text-[12px]"
                />
                <div className="relative w-24 shrink-0">
                  <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[10.5px] text-slate-400">
                    R$
                  </span>
                  <Input
                    value={item.price}
                    onChange={(event) => patchItem(groupIndex, itemIndex, { price: event.target.value })}
                    placeholder="0,00"
                    inputMode="decimal"
                    className="h-7 border-slate-200 bg-white pl-6 text-[12px]"
                  />
                </div>
                <Switch
                  checked={item.active !== false}
                  onCheckedChange={(value) => patchItem(groupIndex, itemIndex, { active: value })}
                  aria-label="Item ativo"
                  className={cn("shrink-0 scale-90")}
                />
                <button
                  type="button"
                  onClick={() => removeItem(groupIndex, itemIndex)}
                  aria-label="Remover item"
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}