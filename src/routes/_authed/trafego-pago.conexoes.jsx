import { createFileRoute } from "@tanstack/react-router";
import ConnectionsPanel from "@/components/trafego/ConnectionsPanel";

export const Route = createFileRoute("/_authed/trafego-pago/conexoes")({
  head: () => ({ meta: [{ title: "Tráfego Pago · Conexões e rastreamento" }] }),
  component: ConnectionsPanel,
});