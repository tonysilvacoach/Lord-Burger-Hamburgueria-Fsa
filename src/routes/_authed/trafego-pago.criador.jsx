import { createFileRoute } from "@tanstack/react-router";
import PromoCardGenerator from "@/components/marketing/PromoCardGenerator";
import AiAdGenerator from "@/components/trafego/AiAdGenerator";
import ManualAdBuilder from "@/components/trafego/ManualAdBuilder";

export const Route = createFileRoute("/_authed/trafego-pago/criador")({
  head: () => ({ meta: [{ title: "Tráfego Pago · Criador de anúncios" }] }),
  component: CriadorPage,
});

function CriadorPage() {
  return (
    <div className="space-y-4">
      <AiAdGenerator />
      <PromoCardGenerator />
      <ManualAdBuilder />
    </div>
  );
}