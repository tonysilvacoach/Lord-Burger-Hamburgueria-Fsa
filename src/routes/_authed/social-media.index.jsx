import { createFileRoute } from "@tanstack/react-router";
import SocialCalendar from "@/components/social/SocialCalendar";

export const Route = createFileRoute("/_authed/social-media/")({
  head: () => ({ meta: [{ title: "Social Media · Calendário" }] }),
  component: SocialCalendar,
});