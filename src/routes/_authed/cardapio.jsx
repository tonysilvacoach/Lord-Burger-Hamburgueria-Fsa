import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import CategoryList from "@/components/menu/CategoryList";
import ProductRow from "@/components/menu/ProductRow";
import ProductDrawer from "@/components/menu/ProductDrawer";

export const Route = createFileRoute("/_authed/cardapio")({ component: MenuPage });

const ALL = "__all__";
const STATUS_LABEL = { ativo: "ativo", pausado: "pausado", esgotado: "esgotado hoje" };

function MenuPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(ALL);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    Promise.all([
      base44.entities.Product.list("-created_date", 200),
      base44.entities.MenuCategory.list("position", 50),
    ]).then(([items, cats]) => {
      setProducts(items);
      setCategories(cats);
      setLoading(false);
    });
  }, []);

  const countFor = (name) => products.filter((product) => product.category === name).length;

  const visible = useMemo(
    () => (selected === ALL ? products : products.filter((product) => product.category === selected)),
    [products, selected],
  );

  const activeCount = products.filter((product) => (product.status || "ativo") === "ativo").length;
  const categoryNames = categories.map((category) => category.name);

  const moveCategory = async (id, direction, index) => {
    const target = index + direction;
    if (target < 0 || target >= categories.length) return;
    const next = [...categories];
    [next[index], next[target]] = [next[target], next[index]];
    const ordered = next.map((category, position) => ({ ...category, position }));
    setCategories(ordered);
    await base44.entities.MenuCategory.bulkUpdate(ordered.map(({ id: catId, position }) => ({ id: catId, position })));
  };

  const renameCategory = async (id, name) => {
    const current = categories.find((category) => category.id === id);
    if (!current || current.name === name) return;
    if (categories.some((category) => category.id !== id && category.name.toLowerCase() === name.toLowerCase())) {
      toast.error("Já existe uma categoria com esse nome.");
      return;
    }
    setCategories((prev) => prev.map((category) => (category.id === id ? { ...category, name } : category)));
    setProducts((prev) => prev.map((product) => (product.category === current.name ? { ...product, category: name } : product)));
    if (selected === current.name) setSelected(name);
    await base44.entities.MenuCategory.update(id, { name });
    await base44.entities.Product.updateMany({ category: current.name }, { $set: { category: name } });
    toast.success("Categoria renomeada");
  };

  const toggleCategory = async (id, active) => {
    setCategories((prev) => prev.map((category) => (category.id === id ? { ...category, active } : category)));
    await base44.entities.MenuCategory.update(id, { active });
    toast.success(active ? "Categoria reativada" : "Categoria pausada no cardápio");
  };

  const createCategory = async (name) => {
    if (categories.some((category) => category.name.toLowerCase() === name.toLowerCase())) {
      toast.error("Já existe uma categoria com esse nome.");
      return;
    }
    const created = await base44.entities.MenuCategory.create({ name, position: categories.length, active: true });
    setCategories((prev) => [...prev, created]);
    setSelected(created.name);
    toast.success(`Categoria "${name}" criada`);
  };

  const openNew = () => {
    setEditing(null);
    setDrawerOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setDrawerOpen(true);
  };

  const saveProduct = async (values) => {
    if (editing) {
      const updated = await base44.entities.Product.update(editing.id, values);
      setProducts((prev) => prev.map((item) => (item.id === editing.id ? { ...item, ...(updated || values) } : item)));
      toast.success(`"${values.name}" atualizado`);
    } else {
      const created = await base44.entities.Product.create(values);
      setProducts((prev) => [created, ...prev]);
      toast.success(`"${values.name}" adicionado ao cardápio`);
    }
    setEditing(null);
    setDrawerOpen(false);
  };

  const setStatus = async (product, status) => {
    setProducts((prev) =>
      prev.map((item) => (item.id === product.id ? { ...item, status, available: status === "ativo" } : item)),
    );
    await base44.entities.Product.update(product.id, { status, available: status === "ativo" });
    toast.success(`"${product.name}" está ${STATUS_LABEL[status]}`);
  };

  const remove = async (product) => {
    if (!window.confirm(`Excluir "${product.name}" do cardápio?`)) return;
    setProducts((prev) => prev.filter((item) => item.id !== product.id));
    await base44.entities.Product.delete(product.id);
    toast.success("Produto excluído");
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-5 lg:px-6">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,30%)_minmax(0,1fr)] lg:items-start">
        <CategoryList
          categories={categories}
          total={products.length}
          countFor={countFor}
          selected={selected}
          onSelect={setSelected}
          onMove={moveCategory}
          onRename={renameCategory}
          onToggle={toggleCategory}
          onCreate={createCategory}
        />

        <section className="min-w-0">
          <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3.5 shadow-card">
            <div>
              <h2 className="font-heading text-[15px] font-bold text-slate-900">
                {selected === ALL ? "Todos os itens" : selected}
              </h2>
              <p className="mt-0.5 text-[11.5px] text-slate-400">
                {loading ? "Carregando..." : `${visible.length} itens nesta lista · ${activeCount} ativos no total`}
              </p>
            </div>
            <button
              type="button"
              onClick={openNew}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-[12.5px] font-bold text-primary-foreground shadow-sm shadow-orange-500/25 transition hover:bg-orange-600"
            >
              <Plus className="h-4 w-4" />
              Novo Produto
            </button>
          </header>

          <div className="mt-3 space-y-2.5">
            {loading && <p className="text-[12.5px] text-slate-400">Carregando cardápio...</p>}

            {!loading && visible.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center">
                <p className="text-[13px] font-semibold text-slate-600">Nenhum produto nesta categoria</p>
                <p className="mt-1 text-[12px] text-slate-400">Crie o primeiro item para começar a vender.</p>
                <button
                  type="button"
                  onClick={openNew}
                  className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-[12px] font-bold text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Novo Produto
                </button>
              </div>
            )}

            {visible.map((product) => (
              <ProductRow
                key={product.id}
                product={product}
                onStatus={setStatus}
                onEdit={openEdit}
                onDelete={remove}
              />
            ))}
          </div>
        </section>
      </div>

      <ProductDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        product={editing}
        categories={categoryNames}
        defaultCategory={selected === ALL ? "" : selected}
        onSave={saveProduct}
      />
    </div>
  );
}