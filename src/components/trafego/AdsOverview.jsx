import { RefreshCw } from "lucide-react";
import AdsList from "@/components/trafego/AdsList";
import AdsMetrics from "@/components/trafego/AdsMetrics";
import useAdsData from "@/hooks/useAdsData";
import useStoreConfig from "@/lib/storeConfig";
import { cn } from "@/lib/utils";

export default function AdsOverview() {
  const { stats, loading, reload } = useAdsData();
  const { config } = useStoreConfig();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-[620px] text-[12px] text-slate-400">
          Investimento estimado pela verba diária dos anúncios ativos. Alcance, cliques, pedidos e faturamento vêm dos
          eventos rastreados no cardápio digital.
        </p>
        <button
          type="button"
          onClick={reload}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-white px-3 text-[12px] font-semibold text-slate-600 hover:bg-slate-50"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
          Atualizar
        </button>
      </div>

      <AdsMetrics totals={stats.totals} loading={loading} />

      <AdsList
        campaigns={stats.list}
        loading={loading}
        city={config?.city || ""}
        onChanged={reload}
      />
    </div>
  );
}