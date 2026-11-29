import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CalendarClock, Check, Globe, Instagram, Loader2, Search, Sparkles, Upload } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { generateSocialCaption } from "@/lib/marketing-fns";
import { cn } from "@/lib/utils";

export const PLATFORM_META = {
  instagram_feed: { label: "Instagram Feed", icon: Instagram, ratio: "aspect-square" },
  instagram_stories: { label: "Stories", icon: Instagram, ratio: "aspect-[9/16]" },
  facebook_feed: { label: "Facebook", icon: Globe, ratio: "aspect-[4/3]" },
  google_business: { label: "Google Meu Negócio", icon: Search, ratio: "aspect-[4/3]" },
};

export const formatSlot = (value) => {
  if (!value) return "sem data";
  const [date, time] = String(value).split("T");
  if (!date) return "sem data";
  return `${date.split("-").reverse().join("/")}${time ? ` · ${time.slice(0, 5)}` : ""}`;
};

const toInputValue = (value) => {
  if (!value) return "";
  const [date, time] = String(value).split("T");
  return `${date}T${(time || "19:00").slice(0, 5)}`;
};

const STATUS_META = {
  pendente: { label: "Pendente", className: "bg-amber-50 text-amber-700" },
  aprovado: { label: "Aprovado", className: "bg-emerald-50 text-emerald-700" },
  publicado: { label: "Publicado", className: "bg-sky-50 text-sky-700" },
};

export default function SocialPostCard({ post, onChanged }) {
  const rewrite = useServerFn(generateSocialCaption);
  const [busy, setBusy] = useState("");
  const [slot, setSlot] = useState(toInputValue(post.scheduled_at));

  const platform = PLATFORM_META[post.platform] || PLATFORM_META.instagram_feed;
  const status = STATUS_META[post.status] || STATUS_META.pendente;
  const PlatformIcon = platform.icon;

  const update = async (patch, message) => {
    await base44.entities.SocialPost.update(post.id, patch);
    toast.success(message);
    onChanged();
  };

  const approve = async () => {
    setBusy("approve");
    try {
      await update({ status: "aprovado" }, "Post aprovado");
    } finally {
      setBusy("");
    }
  };

  const swapImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy("image");
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      await update({ image_url: file_url }, "Imagem trocada");
    } catch {
      toast.error("Não foi possível trocar a imagem.");
    } finally {
      setBusy("");
    }
  };

  const rewriteCaption = async () => {
    setBusy("caption");
    try {
      const result = await rewrite({
        data: {
          productName: post.product_name || "Lord Burger",
          platform: post.platform,
          current: post.caption || "",
        },
      });
      await update({ caption: result.caption, hashtags: result.hashtags }, "Legenda reescrita pela IA");
    } catch {
      toast.error("Não foi possível reescrever a legenda.");
    } finally {
      setBusy("");
    }
  };

  const reschedule = async () => {
    setBusy("date");
    try {
      await update({ scheduled_at: slot }, "Publicação reagendada");
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-card">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-3 py-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
          <PlatformIcon className="h-3.5 w-3.5 text-[#8a6d1f]" />
          {platform.label}
        </span>
        <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold", status.className)}>{status.label}</span>
      </div>

      {post.image_url ? (
        <div className={cn("overflow-hidden bg-slate-900", platform.ratio)}>
          <Image src={post.image_url} fittingType="fill" className="h-full w-full" />
        </div>
      ) : (
        <div
          className={cn(
            "flex items-center justify-center bg-gradient-to-br from-[#111111] to-[#09090B] px-3 text-center",
            platform.ratio,
          )}
        >
          <span className="font-heading text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4AF37]">
            {post.product_name || "Lord Burger"}
          </span>
        </div>
      )}

      <div className="space-y-2 px-3 py-2.5">
        <p className="line-clamp-3 text-[11.5px] leading-relaxed text-slate-600">{post.caption || "Sem legenda"}</p>
        {post.hashtags && <p className="line-clamp-1 text-[10.5px] font-semibold text-[#8a6d1f]">{post.hashtags}</p>}
        <p className="inline-flex items-center gap-1 text-[10.5px] text-slate-400">
          <CalendarClock className="h-3 w-3" />
          {formatSlot(post.scheduled_at)}
        </p>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {post.status === "pendente" && (
            <button
              type="button"
              onClick={approve}
              disabled={busy === "approve"}
              className="inline-flex h-7 items-center gap-1 rounded-lg bg-emerald-600 px-2 text-[10.5px] font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {busy === "approve" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
              Aprovar
            </button>
          )}
          <label className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-border px-2 text-[10.5px] font-semibold text-slate-600 hover:bg-slate-50">
            {busy === "image" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
            Trocar imagem
            <input type="file" accept="image/*" onChange={swapImage} className="hidden" />
          </label>
          <button
            type="button"
            onClick={rewriteCaption}
            disabled={busy === "caption"}
            className="inline-flex h-7 items-center gap-1 rounded-lg border border-border px-2 text-[10.5px] font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
          >
            {busy === "caption" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
            Editar com IA
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <input
            type="datetime-local"
            value={slot}
            onChange={(event) => setSlot(event.target.value)}
            className="h-7 min-w-0 flex-1 rounded-lg border border-border px-2 text-[10.5px] text-slate-600 outline-none focus:border-primary/40"
          />
          <button
            type="button"
            onClick={reschedule}
            disabled={busy === "date" || !slot}
            className="h-7 shrink-0 rounded-lg border border-border px-2 text-[10.5px] font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
          >
            Reagendar
          </button>
        </div>
      </div>
    </div>
  );
}