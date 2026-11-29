import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Ticket, TrendingUp, Users } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import CouponTable from "@/components/marketing/CouponTable";
import CouponDialog from "@/components/marketing/CouponDialog";
import CashbackCard from "@/components/marketing/CashbackCard";
import StatCard from "@/components/overview/StatCard";

export const Route = createFileRoute("/_authed/marketing")({ component: MarketingPage });

function MarketingPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    base44.entities.Coupon.list("-created_date", 100).then((items) => {
      setCoupons(items);
      setLoading(false);
    });
  }, []);

  const active = coupons.filter((coupon) => coupon.active).length;
  const redemptions = coupons.reduce((sum, coupon) => sum + (coupon.uses || 0), 0);

  const create = async (values) => {
    const created = await base44.entities.Coupon.create(values);
    setCoupons((prev) => [created, ...prev]);
    toast.success(`Cupom ${values.code} criado`);
  };

  const toggle = async (coupon, value) => {
    setCoupons((prev) => prev.map((item) => (item.id === coupon.id ? { ...item, active: value } : item)));
    await base44.entities.Coupon.update(coupon.id, { active: value });
    toast.success(value ? `Cupom ${coupon.code} ativado` : `Cupom ${coupon.code} pausado`);
  };

  const remove = async (coupon) => {
    if (!window.confirm(`Excluir o cupom ${coupon.code}?`)) return;
    setCoupons((prev) => prev.filter((item) => item.id !== coupon.id));
    await base44.entities.Coupon.delete(coupon.id);
    toast.success("Cupom excluído");
  };

  return (
    <div className="mx-auto max-w-[1380px] space-y-5 px-4 py-5 lg:px-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Cupons ativos" value={loading ? "—" : active} hint="Valendo agora na loja" icon={Ticket} />
        <StatCard
          label="Resgates"
          value={loading ? "—" : redemptions}
          hint="Total de usos registrados"
          icon={Users}
          tone="emerald"
        />
        <StatCard
          label="Campanhas"
          value={loading ? "—" : coupons.length}
          hint="Cupons criados até hoje"
          icon={TrendingUp}
          tone="sky"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-[14px] font-bold text-slate-900">Cupons da loja</h2>
            <button
              type="button"
              onClick={() => setDialogOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-[12.5px] font-bold text-primary-foreground shadow-sm shadow-orange-500/25 transition hover:bg-orange-600"
            >
              <Plus className="h-4 w-4" />
              Novo cupom
            </button>
          </div>

          {loading && <p className="text-[12.5px] text-slate-400">Carregando cupons...</p>}

          {!loading && coupons.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-10 text-center">
              <p className="text-[13px] font-semibold text-slate-600">Nenhum cupom criado</p>
              <p className="mt-1 text-[12px] text-slate-400">
                Crie um cupom de primeira compra e acompanhe os resgates aqui.
              </p>
            </div>
          )}

          {!loading && coupons.length > 0 && (
            <CouponTable coupons={coupons} onToggle={toggle} onDelete={remove} />
          )}
        </div>

        <CashbackCard />
      </div>

      <CouponDialog open={dialogOpen} onOpenChange={setDialogOpen} onSave={create} />
    </div>
  );
}