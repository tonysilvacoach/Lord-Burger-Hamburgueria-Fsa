import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bike, CheckCircle2, MapPin, Send, Settings } from "lucide-react";
import { base44 } from "@/api/base44Client";
import SectionCard from "@/components/common/SectionCard";
import { whatsappLink } from "@/lib/format";

export const Route = createFileRoute("/_authed/motoboys/app")({
  head: () => ({ meta: [{ title: "Motoboys · App do motoboy" }] }),
  component: MotoboysAppPage,
});

const FEATURES = [
  "Recebe a entrega com endereço e valor na hora",
  "Atualiza o status direto pelo celular",
  "Histórico de entregas e repasses",
  "Sem instalar nada: abre pelo link no WhatsApp",
];

function MotoboysAppPage() {
  const [couriers, setCouriers] = useState([]);

  useEffect(() => {
    base44.entities.Courier.list("-created_date", 100).then(setCouriers);
  }, []);

  const accessLink = (courier) =>
    courier.phone
      ? `${whatsappLink(courier.phone)}?text=${encodeURIComponent(
          `Oi ${courier.name}! Aqui é da loja. Acesse o app do motoboy para receber as entregas: ${window.location.origin}/motoboys`,
        )}`
      : null;

  return (
    <div className="mx-auto max-w-[1080px] space-y-4 px-4 py-5 lg:px-6">
      <SectionCard title="App do motoboy" description="Cada entregador acompanha as entregas pelo celular">
        <div className="grid gap-2 sm:grid-cols-2">
          {FEATURES.map((feature) => (
            <div key={feature} className="flex items-start gap-2 rounded-xl border border-border px-3 py-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <p className="text-[12.5px] text-slate-600">{feature}</p>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Enviar acesso à equipe"
        description="O convite vai pelo WhatsApp do entregador"
        bodyClassName="p-0"
      >
        {couriers.length === 0 ? (
          <p className="px-4 py-10 text-center text-[12.5px] text-slate-400">
            Nenhum entregador cadastrado. Cadastre na aba Equipe para liberar o app.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {couriers.map((courier) => {
              const link = accessLink(courier);
              return (
                <div key={courier.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-slate-500">
                      <Bike className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[12.5px] font-semibold text-slate-800">{courier.name}</p>
                      <p className="flex items-center gap-1 text-[11px] text-slate-400">
                        <MapPin className="h-3 w-3" />
                        {courier.phone || "sem telefone"}
                      </p>
                    </div>
                  </div>
                  {link ? (
                    <a
                      href={link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-500 px-2.5 text-[11.5px] font-bold text-white transition hover:bg-emerald-600"
                    >
                      <Send className="h-3 w-3" />
                      Enviar acesso
                    </a>
                  ) : (
                    <span className="text-[11px] text-slate-400">cadastre o telefone</span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      <Link
        to="/motoboys/configuracoes"
        className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-card transition hover:border-primary/40"
      >
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-50 text-orange-500">
            <Settings className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[12.5px] font-semibold text-slate-800">Configurações de entrega</p>
            <p className="text-[11px] text-slate-400">Atribuição automática, taxa padrão e limite de distância</p>
          </div>
        </div>
        <span className="text-[12px] font-semibold text-orange-600">Abrir</span>
      </Link>
    </div>
  );
}