import { createFileRoute } from "@tanstack/react-router";
import SegmentationPanel from "@/components/trafego/SegmentationPanel";

export const Route = createFileRoute("/_authed/trafego-pago/segmentacao")({
  head: () => ({ meta: [{ title: "Tráfego Pago · Segmentação e destino" }] }),
  component: SegmentationPanel,
});