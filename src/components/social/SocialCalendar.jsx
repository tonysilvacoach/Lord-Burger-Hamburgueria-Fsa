import { useCallback, useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SectionCard from "@/components/common/SectionCard";
import SocialPostCard, { PLATFORM_META } from "@/components/social/SocialPostCard";
import { generateSocialWeek } from "@/lib/marketing-fns";
import { cn } from "@/lib/utils";

const asArray = (result) => (Array.isArray(result) ? result : result?.items || []);

const priceOf = (product) => {
  const promo = Number(product.promo_price || 0);
  return promo > 0 ? promo : Number(product.price || 0);
};

const dateKey = (date) => date.toLocaleDateString("sv-SE");

export default function SocialCalendar() {
  const runWeek = useServerFn(generateSocialWeek);
  const [posts, setPosts] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    base44.entities.SocialPost.list("-created_date", 100)
      .then((rows) => {
        setPosts(asArray(rows));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
    base44.entities.Product.list("name", 100)
      .then((rows) =>
        setProducts(
          asArray(rows).filter(
            (product) => product.available !== false && product.status !== "pausado" && product.status !== "esgotado",
          ),
        ),
      )
      .catch(() => setProducts([]));
  }, [load]);

  const week = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  }, []);

  const pending = posts.filter((post) => post.status === "pendente");

  const generateWeek = async () => {
    if (!products.length) {
      toast.error("Cadastre produtos ativos no cardápio primeiro.");
      return;
    }
    setBusy(true);
    try {
      const result = await runWeek({
        data: {
          products: products.slice(0, 6).map((product) => ({
            name: product.name,
            price: priceOf(product),
            description: product.description || "",
          })),
          count: 5,
        },
      });
      const list = result?.posts || [];
      if (!list.length) throw new Error("sem posts");

      const start = new Date();
      start.setHours(0, 0, 0, 0);
      for (let index = 0; index < list.length; index += 1) {
        const item = list[index];
        const date = new Date(start);
        date.setDate(start.getDate() + index + 1);
        const product = products.find((row) => row.name === item.product_name);
        await base44.entities.SocialPost.create({
          platform: item.platform,
          caption: item.caption,
          hashtags: item.hashtags || "",
          product_name: item.product_name,
          image_url: product?.image_url || "",
          status: "pendente",
          scheduled_at: `${dateKey(date)}T19:00`,
          agent: "Kleber",
        });
      }
      toast.success("Semana montada pelo Kleber");
      load();
    } catch {
      toast.error("Não foi possível montar a semana agora.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <SectionCard
        title="Calendário da semana"
        description="Instagram, Facebook e Google Meu Negócio com a identidade preta e dourada"
        action={
          <button
            type="button"
            onClick={generateWeek}
            disabled={busy}
            className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-primary px-3 text-[11.5px] font-bold text-primary-foreground hover:bg-orange-600 disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
            {busy ? "Montando..." : "Gerar semana com Kleber"}
          </button>
        }
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {week.map((date) => {
            const key = dateKey(date);
            const dayPosts = posts.filter((post) => String(post.scheduled_at || "").startsWith(key));
            return (
              <div key={key} className="rounded-xl border border-border bg-white p-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                  {date.toLocaleDateString("pt-BR", { weekday: "short" })}
                </p>
                <p className="text-[11.5px] font-bold text-slate-700">
                  {date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}
                </p>
                <div className="mt-1.5 space-y-1">
                  {dayPosts.length === 0 && <p className="text-[10.5px] text-slate-300">—</p>}
                  {dayPosts.map((post) => {
                    const platform = PLATFORM_META[post.platform] || PLATFORM_META.instagram_feed;
                    const Icon = platform.icon;
                    return (
                      <div
                        key={post.id}
                        className={cn(
                          "flex items-center gap-1 rounded-lg px-1.5 py-1 text-[10px] font-semibold",
                          post.status === "pendente" ? "bg-amber-50 text-amber-800" : "bg-slate-50 text-slate-600",
                        )}
                      >
                        <Icon className="h-2.5 w-2.5 shrink-0" />
                        <span className="truncate">{post.product_name || platform.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        {loading && (
          <p className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] text-slate-400">
            <Loader2 className="h-3 w-3 animate-spin" />
            Carregando publicações...
          </p>
        )}
      </SectionCard>

      <div>
        <div className="mb-2 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-[14px] font-bold text-slate-900">Fila de aprovação</h2>
            <p className="text-[11.5px] text-slate-400">{pending.length} publicações aguardando você</p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
            <CalendarDays className="h-3 w-3" />
            Próximos 7 dias
          </span>
        </div>

        {pending.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 px-6 py-10 text-center">
            <p className="text-[12.5px] font-semibold text-slate-600">Nenhum post pendente</p>
            <p className="mt-1 text-[11.5px] text-slate-400">
              Use “Gerar semana com Kleber” para criar as publicações a partir do cardápio.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {pending.map((post) => (
              <SocialPostCard key={post.id} post={post} onChanged={load} />
            ))}
          </div>
        )}
      </div>

      {posts.filter((post) => post.status !== "pendente").length > 0 && (
        <SectionCard title="Aprovados e publicados" description="Fila pronta para ir ao ar">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {posts
              .filter((post) => post.status !== "pendente")
              .slice(0, 8)
              .map((post) => (
                <SocialPostCard key={post.id} post={post} onChanged={load} />
              ))}
          </div>
        </SectionCard>
      )}
    </div>
  );
}