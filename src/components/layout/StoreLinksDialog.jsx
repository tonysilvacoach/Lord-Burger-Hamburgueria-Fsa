import { useEffect, useState } from "react";
import { Check, Copy, QrCode } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { whatsappLink } from "@/lib/format";

export default function StoreLinksDialog({ open, onOpenChange, storeName }) {
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) setLink(`${window.location.origin}/cardapio-digital`);
  }, [open]);

  const copy = async () => {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[420px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-heading text-[16px] font-bold text-slate-900">
            <QrCode className="h-4 w-4 text-primary" />
            QR Code & Links
          </DialogTitle>
          <DialogDescription className="text-[12.5px] text-slate-500">
            Divulgue o cardápio de {storeName || "sua loja"} no WhatsApp, nas redes e no balcão.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">Link do cardápio</p>
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={link}
                className="h-10 flex-1 rounded-xl border border-border bg-slate-50 px-3 text-[12.5px] text-slate-600 outline-none"
              />
              <button
                type="button"
                onClick={copy}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-primary px-3 text-[12px] font-bold text-primary-foreground transition hover:bg-orange-600"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copiado" : "Copiar"}
              </button>
            </div>
          </div>

          <a
            href={`${whatsappLink("")}?text=${encodeURIComponent(`Peça pelo nosso cardápio digital: ${link}`)}`}
            target="_blank"
            rel="noreferrer"
            className="flex h-10 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 text-[12.5px] font-bold text-emerald-700 transition hover:bg-emerald-100"
          >
            Compartilhar no WhatsApp
          </a>

          <p className="rounded-xl bg-slate-50 p-3 text-[11.5px] leading-relaxed text-slate-500">
            Use este link na bio do Instagram, nos stories e no status do WhatsApp para receber pedidos sem
            intermediários.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}