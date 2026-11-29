import { createFileRoute } from "@tanstack/react-router";
import PromoCardGenerator from "@/components/marketing/PromoCardGenerator";
import SocialGenerator from "@/components/social/SocialGenerator";

export const Route = createFileRoute("/_authed/social-media/gerador")({
  head: () => ({ meta: [{ title: "Social Media · Gerador de posts" }] }),
  component: GeradorPage,
});

function GeradorPage() {
  return (
    <div className="space-y-4">
      <SocialGenerator />
      <PromoCardGenerator />
    </div>
  );
}