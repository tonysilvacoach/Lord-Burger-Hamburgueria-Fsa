import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Banknote, Clock, CreditCard, LogOut, Save, Zap } from "lucide-react";
import { toast } from "sonner";
import SectionCard from "@/components/common/SectionCard";
import AddressPanel from "@/components/settings/AddressPanel";
import BrandUnitPanel from "@/components/settings/BrandUnitPanel";
import CompanyPanel from "@/components/settings/CompanyPanel";
import useStoreConfig from "@/lib/storeConfig";
import { useAuth } from "@/lib/AuthContext";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/configuracoes")({ component: SettingsPage });

const TABS = [
  { key: "marca", label: "Marca e unidade" },
  { key: "endereco", label: "Endereço" },
  { key: "empresa", label: "Dados da empresa" },
  { key: "operacao", label: "Operação" },
];

const PAYMENTS = [
  { key: "payment_pix", label: "Pix Automático", hint: "Confirmação instantânea no checkout", icon: Zap },
  { key: "payment_card", label: "Cartão na Entrega", hint: "Maquininha com o entregador", icon: CreditCard },
  { key: "payment_cash", label: "Dinheiro", hint: "Com opção de troco no pedido", icon: Banknote },
];

function SettingsPage() {
  const { user, logout } = useAuth();
  const { config, save } = useStoreConfig();
  const [form, setForm] = useState(null);
  const [tab, setTab] = useState("marca");

  useEffect(() => {
    if (!config) return;
    setForm({
      store_name: config.store_name || "",
      tagline: config.tagline || "",
      whatsapp: config.whatsapp || "",
      open_now: Boolean(config.open_now),
      open_from: config.open_from || "18:00",
      open_to: config.open_to || "23:30",
      payment_pix: config.payment_pix !== false,
      payment_card: config.payment_card !== false,
      payment_cash: config.payment_cash !== false,
    });
  }, [config]);

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));
  const toggle = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    await save(form);
    toast.success("Configurações salvas");
  };

  return (
    <div className="mx-auto max-w-[900px] space-y-4 px-4 py-5 lg:px-6">
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto rounded-xl border border-border bg-white p-1">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={cn(
              "h-8 shrink-0 rounded-lg px-3 text-[12.5px] font-bold transition",
              tab === item.key ? "bg-primary text-primary-foreground" : "text-slate-500 hover:bg-slate-50",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {!form ? (
        <p className="text-[12.5px] text-slate-400">Carregando...</p>
      ) : tab === "marca" ? (
        <SectionCard
          title="Marca e unidade"
          description="Como a loja aparece no cardápio e nas mensagens para os clientes"
        >
          <BrandUnitPanel config={config} save={save} />
        </SectionCard>
      ) : tab === "endereco" ? (
        <SectionCard title="Endereço" description="Onde a loja fica e até onde ela entrega">
          <AddressPanel config={config} save={save} />
        </SectionCard>
      ) : tab === "empresa" ? (
        <SectionCard title="Dados da empresa" description="Informações cadastrais da loja">
          <CompanyPanel config={config} save={save} />
        </SectionCard>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <SectionCard title="Dados da loja" description="Aparecem no cardápio online e nos cupons">
            <div className="space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="store-name">Nome da loja</Label>
                  <Input id="store-name" value={form.store_name} onChange={set("store_name")} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="store-tagline">Assinatura</Label>
                  <Input id="store-tagline" value={form.tagline} onChange={set("tagline")} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="store-whatsapp">WhatsApp da loja</Label>
                  <Input
                    id="store-whatsapp"
                    value={form.whatsapp}
                    onChange={set("whatsapp")}
                    placeholder="(61) 9 9999-0000"
                  />
                </div>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Horário de funcionamento" description="Quando a loja aceita pedidos">
            <div className="space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="open-from">Abre às</Label>
                  <Input id="open-from" type="time" value={form.open_from} onChange={set("open_from")} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="open-to">Fecha às</Label>
                  <Input id="open-to" type="time" value={form.open_to} onChange={set("open_to")} />
                </div>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-border px-3 py-2.5">
                <div className="flex items-start gap-2.5 pr-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <div>
                    <p className="text-[12.5px] font-semibold text-slate-800">Loja aberta para pedidos</p>
                    <p className="text-[11px] text-slate-400">
                      Pause a loja para parar de receber pedidos sem fechar o cardápio
                    </p>
                  </div>
                </div>
                <Switch checked={form.open_now} onCheckedChange={toggle("open_now")} />
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Formas de pagamento" description="O que o cliente pode escolher no checkout">
            <div className="space-y-2">
              {PAYMENTS.map((method) => (
                <div
                  key={method.key}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500">
                      <method.icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[12.5px] font-semibold text-slate-800">{method.label}</p>
                      <p className="text-[11px] text-slate-400">{method.hint}</p>
                    </div>
                  </div>
                  <Switch checked={form[method.key]} onCheckedChange={toggle(method.key)} />
                </div>
              ))}
            </div>
          </SectionCard>

          <button
            type="submit"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-primary-foreground shadow-sm shadow-orange-500/25 transition hover:bg-orange-600"
          >
            <Save className="h-3.5 w-3.5" />
            Salvar alterações
          </button>
        </form>
      )}

      <SectionCard title="Sua conta" description="Acesso ao painel do ChefFlow">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-slate-900">{user?.full_name || "Conta"}</p>
            <p className="truncate text-[12px] text-slate-400">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={() => logout()}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-border px-3 text-[12.5px] font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sair
          </button>
        </div>
      </SectionCard>
    </div>
  );
}