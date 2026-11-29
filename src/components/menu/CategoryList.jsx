import { useState } from "react";
import { ArrowDown, ArrowUp, Check, Pencil, Plus, X } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

function IconButton({ icon: Icon, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
    >
      <Icon className="h-3.5 w-3.5" />
    </button>
  );
}

export default function CategoryList({
  categories,
  total,
  countFor,
  selected,
  onSelect,
  onMove,
  onRename,
  onToggle,
  onCreate,
}) {
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState("");
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");

  const commitRename = () => {
    const value = draft.trim();
    if (value) onRename(editingId, value);
    setEditingId(null);
  };

  const commitNew = () => {
    const value = newName.trim();
    if (!value) return;
    onCreate(value);
    setNewName("");
    setAdding(false);
  };

  return (
    <aside className="overflow-hidden rounded-2xl border border-border bg-card shadow-card lg:sticky lg:top-[76px]">
      <header className="border-b border-slate-100 px-4 py-3.5">
        <h2 className="font-heading text-[14px] font-bold text-slate-900">Categorias</h2>
        <p className="mt-0.5 text-[11.5px] text-slate-400">
          {categories.length} categorias · {total} itens no cardápio
        </p>
      </header>

      <div className="divide-y divide-slate-100">
        <button
          type="button"
          onClick={() => onSelect("__all__")}
          className={cn(
            "flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left transition",
            selected === "__all__" ? "bg-primary/5" : "hover:bg-slate-50",
          )}
        >
          <span className={cn("text-[13px] font-semibold", selected === "__all__" ? "text-primary" : "text-slate-700")}>
            Todos os itens
          </span>
          <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-bold text-slate-500">{total}</span>
        </button>

        {categories.map((category, index) => {
          const isActive = selected === category.name;
          const paused = category.active === false;

          return (
            <div key={category.id} className={cn("flex items-center gap-1 pl-2 pr-1", isActive && "bg-primary/5")}>
              {editingId === category.id ? (
                <div className="flex flex-1 items-center gap-1 py-1.5">
                  <input
                    autoFocus
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") commitRename();
                      if (event.key === "Escape") setEditingId(null);
                    }}
                    className="h-8 min-w-0 flex-1 rounded-lg border border-primary/40 px-2 text-[13px] text-slate-800 outline-none ring-4 ring-primary/10"
                  />
                  <IconButton icon={Check} label="Salvar nome" onClick={commitRename} />
                  <IconButton icon={X} label="Cancelar" onClick={() => setEditingId(null)} />
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onSelect(category.name)}
                    className="min-w-0 flex-1 rounded-lg px-2 py-2 text-left"
                  >
                    <span
                      className={cn(
                        "flex items-center gap-1.5 truncate text-[13px] font-semibold",
                        isActive ? "text-primary" : paused ? "text-slate-400 line-through" : "text-slate-700",
                      )}
                    >
                      {category.name}
                    </span>
                    <span className="text-[10.5px] text-slate-400">
                      {countFor(category.name)} itens{paused ? " · pausada" : ""}
                    </span>
                  </button>

                  <div className="flex shrink-0 items-center gap-0.5">
                    <IconButton icon={ArrowUp} label="Subir categoria" onClick={() => onMove(category.id, -1, index)} />
                    <IconButton icon={ArrowDown} label="Descer categoria" onClick={() => onMove(category.id, 1, index)} />
                    <IconButton
                      icon={Pencil}
                      label="Renomear categoria"
                      onClick={() => {
                        setEditingId(category.id);
                        setDraft(category.name);
                      }}
                    />
                    <Switch
                      checked={!paused}
                      onCheckedChange={(value) => onToggle(category.id, value)}
                      aria-label={`Pausar ${category.name}`}
                      className="ml-1 scale-90"
                    />
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      <div className="border-t border-slate-100 p-2">
        {adding ? (
          <div className="flex items-center gap-1">
            <input
              autoFocus
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") commitNew();
                if (event.key === "Escape") setAdding(false);
              }}
              placeholder="Nome da categoria"
              className="h-8 min-w-0 flex-1 rounded-lg border border-border px-2 text-[13px] text-slate-800 outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
            />
            <IconButton icon={Check} label="Criar categoria" onClick={commitNew} />
            <IconButton icon={X} label="Cancelar" onClick={() => setAdding(false)} />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex w-full items-center gap-1.5 rounded-xl px-2 py-2 text-[12.5px] font-bold text-primary transition hover:bg-primary/5"
          >
            <Plus className="h-3.5 w-3.5" />
            Nova Categoria
          </button>
        )}
      </div>
    </aside>
  );
}