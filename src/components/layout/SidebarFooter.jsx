import { useEffect, useState } from "react";
import { Gift, LifeBuoy, LogOut, ScrollText, ChevronsLeft, ChevronsRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/lib/AuthContext";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

const VERSION = "v1.4.0";

const LEGAL = {
  termos: {
    title: "Termos de uso",
    body: "O ChefFlow é fornecido para uso exclusivo da sua operação de cardápio digital e delivery. Você é responsável pelas informações publicadas no cardápio, pelos preços praticados e pelo cumprimento dos pedidos recebidos. O uso indevido da plataforma, a tentativa de acesso a dados de outras lojas e a automação abusiva de mensagens podem levar à suspensão da conta.",
  },
  privacidade: {
    title: "Política de privacidade",
    body: "Os dados dos seus clientes (nome, telefone, endereço e histórico de pedidos) são usados apenas para processar pedidos, oferecer atendimento e enviar campanhas que você criar. Não vendemos nem compartilhamos essas informações com terceiros. Você pode solicitar a exclusão dos dados de qualquer cliente a qualquer momento pelo suporte.",
  },
};

export default function SidebarFooter({ collapsed = false, onToggle, onNavigate }) {
  const { user, logout } = useAuth();
  const [dialog, setDialog] = useState(null);
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const referralCode = (user?.email || "chefflow").split("@")[0].toUpperCase().slice(0, 8);
  const referralLink = `${origin}/?indica=${referralCode}`;

  const copyReferral = async () => {
    await navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (collapsed) {
    return (
      <div className="flex flex-col items-center gap-1.5 border-t border-border px-2 py-2.5">
        <button
          type="button"
          onClick={() => setDialog("indicacao")}
          title="Ganhe até R$ 420 indicando lojas"
          className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-700"
        >
          <Gift className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setDialog("suporte")}
          title="Suporte"
          className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-700"
        >
          <LifeBuoy className="h-4 w-4" />
        </button>
        <div className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-[10.5px] font-bold text-slate-600">
          {initials(user?.full_name || user?.email || "CF") || "CF"}
        </div>
        <button
          type="button"
          onClick={() => logout()}
          title="Sair"
          className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onToggle}
          title="Expandir menu"
          className="mt-1 grid h-7 w-7 place-items-center rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-700"
        >
          <ChevronsRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="border-t border-border p-2.5">
      <button
        type="button"
        onClick={() => setDialog("indicacao")}
        className="flex w-full items-center gap-2 rounded-xl border border-dashed border-orange-200 bg-orange-50/60 px-2.5 py-2 text-left transition hover:bg-orange-50"
      >
        <Gift className="h-4 w-4 shrink-0 text-orange-500" />
        <span className="min-w-0">
          <span className="block text-[11.5px] font-bold text-orange-700">Ganhe até R$ 420</span>
          <span className="block text-[10px] text-orange-500/80">Indique lojas e receba</span>
        </span>
      </button>

      <button
        type="button"
        onClick={() => setDialog("suporte")}
        className="mt-1.5 flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-[12px] font-medium text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
      >
        <LifeBuoy className="h-4 w-4 text-slate-400" />
        Suporte
      </button>

      <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-border bg-white p-2">
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-900 text-[10.5px] font-bold text-white">
          {initials(user?.full_name || user?.email || "CF") || "CF"}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11.5px] font-bold uppercase tracking-tight text-slate-800">
            {user?.full_name || "Sua loja"}
          </p>
          <p className="truncate text-[10px] text-slate-400">
            Acesso: {user?.role === "admin" ? "Dono" : "Equipe"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => logout()}
          aria-label="Sair da conta"
          className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-slate-300 transition hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 px-1">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setDialog("termos")}
            className="truncate text-[10px] text-slate-400 hover:text-slate-600"
          >
            Termos de uso
          </button>
          <span className="text-[9px] text-slate-300">•</span>
          <button
            type="button"
            onClick={() => setDialog("privacidade")}
            className="truncate text-[10px] text-slate-400 hover:text-slate-600"
          >
            Privacidade
          </button>
        </div>
        <span className="shrink-0 text-[10px] text-slate-300">{VERSION}</span>
      </div>

      <button
        type="button"
        onClick={onToggle}
        className="mt-1.5 flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-[11.5px] font-medium text-slate-400 transition hover:bg-slate-50 hover:text-slate-700"
      >
        <ChevronsLeft className="h-4 w-4" />
        Recolher menu
      </button>

      <Dialog open={dialog === "indicacao"} onOpenChange={(next) => setDialog(next ? "indicacao" : null)}>
        <DialogContent className="max-w-[420px]">
          <DialogHeader>
            <DialogTitle className="font-heading text-[16px] font-bold text-slate-900">Indique e ganhe</DialogTitle>
            <DialogDescription className="text-[12.5px] text-slate-500">
              Compartilhe seu código com outros restaurantes. A cada loja que assinar, você recebe crédito de até R$ 420.
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-xl border border-border bg-slate-50 p-3">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">Seu código</p>
            <p className="mt-1 font-mono text-[15px] font-bold tracking-[0.12em] text-slate-900">{referralCode}</p>
            <p className="mt-2 break-all text-[11px] text-slate-500">{referralLink}</p>
          </div>
          <button
            type="button"
            onClick={copyReferral}
            className="h-10 w-full rounded-xl bg-primary text-[12.5px] font-bold text-primary-foreground transition hover:bg-orange-600"
          >
            {copied ? "Link copiado!" : "Copiar link de indicação"}
          </button>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === "suporte"} onOpenChange={(next) => setDialog(next ? "suporte" : null)}>
        <DialogContent className="max-w-[420px]">
          <DialogHeader>
            <DialogTitle className="font-heading text-[16px] font-bold text-slate-900">Suporte ChefFlow</DialogTitle>
            <DialogDescription className="text-[12.5px] text-slate-500">
              Conte o que está acontecendo e nosso time responde em até 1 dia útil.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <a
              href="https://wa.me/5511999990000?text=Ol%C3%A1%2C%20preciso%20de%20ajuda%20com%20o%20ChefFlow"
              target="_blank"
              rel="noreferrer"
              className="flex h-10 items-center justify-center rounded-xl bg-emerald-500 text-[12.5px] font-bold text-white transition hover:bg-emerald-600"
            >
              Falar no WhatsApp
            </a>
            <a
              href="mailto:suporte@chefflow.app?subject=Ajuda%20com%20o%20ChefFlow"
              className="flex h-10 items-center justify-center rounded-xl border border-border text-[12.5px] font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Enviar e-mail
            </a>
            <button
              type="button"
              onClick={() => setDialog("tutoriais")}
              className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-border text-[12.5px] font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <ScrollText className="h-3.5 w-3.5" />
              Ver tutoriais
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={dialog === "tutoriais" || dialog === "termos" || dialog === "privacidade"}
        onOpenChange={(next) => setDialog(next ? dialog : null)}
      >
        <DialogContent className="max-w-[460px]">
          <DialogHeader>
            <DialogTitle className="font-heading text-[16px] font-bold text-slate-900">
              {dialog === "tutoriais" ? "Tutoriais rápidos" : LEGAL[dialog]?.title}
            </DialogTitle>
          </DialogHeader>
          {dialog === "tutoriais" ? (
            <ol className="space-y-2 text-[12.5px] leading-relaxed text-slate-600">
              <li>1. Cadastre produtos no Editor de cardápio e organize por categorias.</li>
              <li>2. Ajuste horários, taxas e formas de pagamento em Administrar loja.</li>
              <li>3. Ative o Atendimento IA para responder e anotar pedidos no WhatsApp.</li>
              <li>4. Acompanhe cada etapa no Gestor de pedidos e mova os cards até a conclusão.</li>
              <li>5. Use Relatórios para ver faturamento, clientes e cupons do período.</li>
            </ol>
          ) : (
            <p className="text-[12.5px] leading-relaxed text-slate-600">{LEGAL[dialog]?.body}</p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}