import { Heart, MapPin, MessageCircle, Send, Star } from "lucide-react";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

const PLATFORMS = [
  { key: "instagram_feed", label: "Feed Instagram" },
  { key: "instagram_stories", label: "Stories / Reels" },
  { key: "facebook_feed", label: "Feed Facebook" },
  { key: "google_business", label: "Google Meu Negócio" },
];

function Media({ ad, className }) {
  if (ad.media_url) {
    return (
      <div className={cn("overflow-hidden bg-slate-900", className)}>
        <Image src={ad.media_url} fittingType="fill" className="h-full w-full" />
      </div>
    );
  }
  return (
    <div
      className={cn(
        "flex items-center justify-center bg-gradient-to-br from-[#111111] via-[#1c1c1c] to-[#09090B] text-center",
        className,
      )}
    >
      <span className="px-3 font-heading text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4AF37]">
        {ad.product_name || "Lord Burger"}
      </span>
    </div>
  );
}

function InstagramFeed({ ad, brand }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-card">
      <div className="flex items-center gap-2 px-3 py-2">
        <span className="h-6 w-6 rounded-full bg-[#111111] ring-1 ring-[#D4AF37]" />
        <div className="min-w-0">
          <p className="truncate text-[11.5px] font-bold text-slate-900">{brand}</p>
          <p className="text-[10px] text-slate-400">Patrocinado</p>
        </div>
      </div>
      <Media ad={ad} className="aspect-square w-full" />
      <div className="flex items-center gap-3 px-3 pt-2 text-slate-500">
        <Heart className="h-3.5 w-3.5" />
        <MessageCircle className="h-3.5 w-3.5" />
        <Send className="h-3.5 w-3.5" />
      </div>
      <div className="px-3 pb-3 pt-1.5">
        <p className="text-[11.5px] font-bold leading-snug text-slate-900">{ad.headline || "Título do anúncio"}</p>
        <p className="mt-0.5 line-clamp-3 text-[11px] leading-relaxed text-slate-600">
          {ad.primary_text || "O texto principal do anúncio aparece aqui."}
        </p>
        <p className="mt-1 text-[10.5px] font-bold text-[#8a6d1f]">{ad.cta || "Pedir agora"}</p>
      </div>
    </div>
  );
}

function InstagramStories({ ad, brand }) {
  return (
    <div className="relative aspect-[9/16] overflow-hidden rounded-2xl border border-border bg-[#09090B]">
      <Media ad={ad} className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/40" />
      <div className="absolute inset-x-0 top-0 flex items-center gap-1.5 px-3 pt-2.5">
        <span className="h-5 w-5 rounded-full bg-white/20 ring-1 ring-white/40" />
        <span className="text-[10px] font-bold text-white">{brand}</span>
        <span className="ml-auto text-[9px] font-semibold text-white/60">Patrocinado</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 px-3 pb-4">
        <p className="font-heading text-[13px] font-extrabold leading-tight text-white">{ad.headline || "Título do anúncio"}</p>
        <p className="mt-1 line-clamp-2 text-[10.5px] leading-relaxed text-white/75">
          {ad.primary_text || "Texto curto para stories."}
        </p>
        <span className="mt-2 inline-flex rounded-full bg-[#D4AF37] px-3 py-1 text-[10.5px] font-extrabold text-[#111111]">
          {ad.cta || "Pedir agora"}
        </span>
      </div>
    </div>
  );
}

function FacebookFeed({ ad, brand }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-card">
      <div className="flex items-center gap-2 px-3 py-2">
        <span className="h-6 w-6 rounded-full bg-[#111111] ring-1 ring-[#D4AF37]" />
        <div className="min-w-0">
          <p className="truncate text-[11.5px] font-bold text-slate-900">{brand}</p>
          <p className="text-[10px] text-slate-400">Patrocinado · <span className="text-slate-300">🌐</span></p>
        </div>
      </div>
      <p className="px-3 pb-2 text-[11px] leading-relaxed text-slate-700">
        {ad.primary_text || "O texto principal do anúncio aparece aqui."}
      </p>
      <Media ad={ad} className="aspect-[4/3] w-full" />
      <div className="flex items-center justify-between gap-2 bg-slate-50 px-3 py-2">
        <div className="min-w-0">
          <p className="truncate text-[10px] uppercase tracking-wide text-slate-400">lordburger.com.br</p>
          <p className="truncate text-[11px] font-bold text-slate-900">{ad.headline || "Título do anúncio"}</p>
        </div>
        <span className="shrink-0 rounded-lg bg-[#111111] px-2 py-1 text-[10px] font-bold text-[#FACC15]">
          {ad.cta || "Pedir agora"}
        </span>
      </div>
    </div>
  );
}

function GoogleCard({ ad, brand, city }) {
  return (
    <div className="rounded-2xl border border-border bg-white p-3 shadow-card">
      <div className="flex items-start gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-[#111111] text-[11px] font-extrabold text-[#D4AF37]">
          LB
        </span>
        <div className="min-w-0">
          <p className="truncate text-[12px] font-bold text-slate-900">{brand}</p>
          <p className="flex items-center gap-1 text-[10px] text-slate-400">
            <MapPin className="h-2.5 w-2.5" /> {city || "Sua cidade"}
          </p>
        </div>
      </div>
      <div className="mt-1.5 flex items-center gap-1">
        {[0, 1, 2, 3, 4].map((index) => (
          <Star key={index} className="h-2.5 w-2.5 fill-[#D4AF37] text-[#D4AF37]" />
        ))}
        <span className="text-[10px] text-slate-400">4,9</span>
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-slate-600">
        {ad.google_post || ad.primary_text || "Atualização publicada no perfil do Google Meu Negócio."}
      </p>
      <span className="mt-2 inline-flex rounded-lg border border-[#D4AF37] px-2.5 py-1 text-[10.5px] font-bold text-[#8a6d1f]">
        {ad.cta || "Pedir agora"}
      </span>
    </div>
  );
}

export default function AdPreviewGrid({ ad = {}, brand = "Lord Burger", city = "" }) {
  const render = (platform) => {
    if (platform === "instagram_stories") return <InstagramStories ad={ad} brand={brand} />;
    if (platform === "facebook_feed") return <FacebookFeed ad={ad} brand={brand} />;
    if (platform === "google_business") return <GoogleCard ad={ad} brand={brand} city={city} />;
    return <InstagramFeed ad={ad} brand={brand} />;
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {PLATFORMS.map((platform) => (
        <div key={platform.key}>
          <p className="mb-1.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">{platform.label}</p>
          {render(platform.key)}
        </div>
      ))}
    </div>
  );
}