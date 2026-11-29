import { createFileRoute } from "@tanstack/react-router";
import AdsOverview from "@/components/trafego/AdsOverview";

export const Route = createFileRoute("/_authed/trafego-pago/")({
  head: () => ({ meta: [{ title: "Tráfego Pago · Visão geral" }] }),
  component: AdsOverview,
});