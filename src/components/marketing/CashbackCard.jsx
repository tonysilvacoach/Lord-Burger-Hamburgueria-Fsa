import { useEffect, useState } from "react";
import { Coins } from "lucide-react";
import { toast } from "sonner";
import SectionCard from "@/components/common/SectionCard";
import useStoreConfig from "@/lib/storeConfig";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { brl } from "@/lib/format";

export default function CashbackCard() {
  const { config, save } = useStoreConfig();
  const [percent, setPercent] = useState("");

  useEffect(() => {
    if (config) setPercent(String(config.cashback_percent ?? 0));
  }, [config]);

  const submit = async (event) => {
    event.preventDefault();
    const value = Number(String(percent).replace(",", ".")) || 0;
    await save({ cashback_percent: value });
    toast.success("Programa de cashback atualizado");
  };

  const value = Number(String(percent).replace(",", ".")) || 0;

  return (
    <SectionCard title="Programa de cashback" description="Quanto volta para o cliente em cada pedido">
      <form onSubmit={submit} className="space-y-3.5">
        <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-amber-700">
          <Coins className="h-4 w-4 shrink-0" />
          <p className="text-[11.5px] font-semibold">Crédito automático na carteira do cliente</p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="cashback">Percentual que volta (%)</Label>
          <Input
            id="cashback"
            value={percent}
            onChange={(event) => setPercent(event.target.value)}
            inputMode="decimal"
            placeholder="3"
          />
        </div>

        <p className="text-[11.5px] leading-relaxed text-slate-400">
          Em um pedido de R$ 100,00 o cliente recebe{" "}
          <strong className="font-semibold text-slate-600">{brl((value / 100) * 100)}</strong> de volta para usar no
          próximo pedido.
        </p>

        <button
          type="submit"
          className="inline-flex h-9 w-full items-center justify-center rounded-xl bg-slate-900 text-[12.5px] font-bold text-white transition hover:bg-slate-800"
        >
          Salvar cashback
        </button>
      </form>
    </SectionCard>
  );
}