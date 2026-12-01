import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Save, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SectionCard from "@/components/common/SectionCard";
import AttendantChat from "@/components/ai/AttendantChat";
import AtendimentoTabs from "@/components/atendimento/AtendimentoTabs";
import AutoAttendanceCard from "@/components/atendimento/AutoAttendanceCard";
import WhatsAppConnectionCard from "@/components/atendimento/WhatsAppConnectionCard";
import AttendantIdentityCard from "@/components/atendimento/AttendantIdentityCard";
import PersonalityCard from "@/components/atendimento/PersonalityCard";
import OrdersCard from "@/components/atendimento/OrdersCard";
import useStoreConfig from "@/lib/storeConfig";
import { createAttendantVoice } from "@/lib/ai-fns";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/_authed/atendimento-ia")({ component: AiPage });

function AiPage() {
  const { config, save } = useStoreConfig();
  const createVoice = useServerFn(createAttendantVoice);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(null);
  const [creatingVoice, setCreatingVoice] = useState(false);

  useEffect(() => {
    base44.entities.Product.list("-created_date", 200).then(setProducts);
  }, []);

  useEffect(() => {
    if (!config) return;
    setForm({
      ai_name: config.ai_name || "",
      ai_tone: config.ai_tone || "feliz",
      ai_style: config.ai_style || "objetivo",
      ai_emoji: config.ai_emoji || "moderado",
      ai_advanced: config.ai_advanced !== false,
      ai_persona: config.ai_persona || "",
      ai_avoid: config.ai_avoid || "",
      ai_enabled: config.ai_enabled !== false,
      ai_hours: config.ai_hours || "sempre",
      ai_test_mode: Boolean(config.ai_test_mode),
      ai_audio: config.ai_audio !== false,
      ai_voice: config.ai_voice || "",
      ai_voice_speed: config.ai_voice_speed || "normal",
      ai_take_orders: config.ai_take_orders !== false,
      ai_whatsapp_number: config.ai_whatsapp_number || "",
      welcome_message: config.welcome_message || "",
      ai_instructions: config.ai_instructions || "",
      ai_auto_accept: Boolean(config.ai_auto_accept),
      menu_send_mode: config.menu_send_mode || "button",
      menu_link_url: config.menu_link_url || "https://lordburger.com.br",
      menu_pdf_url: config.menu_pdf_url || "",
      cart_recovery: config.cart_recovery !== false,
      cart_recovery_minutes: String(config.cart_recovery_minutes ?? 20),
      cart_recovery_discount: String(config.cart_recovery_discount ?? 10),
      inactive_blast: Boolean(config.inactive_blast),
      inactive_days: String(config.inactive_days ?? 30),
    });
  }, [config]);

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));
  const setValue = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const toggle = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleCreateVoice = async () => {
    setCreatingVoice(true);
    try {
      const text = (form.welcome_message || "Oi! Aqui é a Vick, do Lord Burger. Como posso te ajudar?").slice(0, 300);
      const result = await createVoice({ data: { text } });
      if (!result?.url) throw new Error("sem áudio");
      setForm((prev) => ({ ...prev, ai_voice: result.url }));
      await save({ ai_voice: result.url });
      toast.success("Voz da Vick criada");
    } catch {
      toast.error("Não foi possível criar a voz agora");
    } finally {
      setCreatingVoice(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    await save({
      ...form,
      cart_recovery_minutes: Number(form.cart_recovery_minutes) || 0,
      cart_recovery_discount: Number(form.cart_recovery_discount) || 0,
      inactive_days: Number(form.inactive_days) || 30,
    });
    toast.success("Atendimento IA atualizado");
  };
  return (
    <div className="mx-auto max-w-[1380px] px-4 py-5 lg:px-6">
      <AtendimentoTabs />
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          {!form ? (
            <p className="text-[12.5px] text-slate-400">Carregando configurações...</p>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <AutoAttendanceCard form={form} set={set} setValue={setValue} toggle={toggle} onCreateVoice={handleCreateVoice} creatingVoice={creatingVoice} />
              <WhatsAppConnectionCard form={form} set={set} save={save} />
              
              <PersonalityCard form={form} set={set} setValue={setValue} toggle={toggle} />
              <OrdersCard form={form} toggle={toggle} />

              <SectionCard title="Envio do cardápio no WhatsApp" description="Escolha como a Vick envia o cardápio quando o cliente pedir">
                <div className="space-y-3.5">
                  <div className="space-y-1.5">
                    <Label htmlFor="menu-send-mode">Formato de envio</Label>
                    <select id="menu-send-mode" value={form.menu_send_mode} onChange={set("menu_send_mode")} className="h-10 w-full rounded-xl border border-border bg-white px-3 text-[12.5px] outline-none focus:border-primary/40">
                      <option value="button">Botão clicável ("Abrir Cardápio")</option>
                      <option value="link">Link direto na mensagem</option>
                      <option value="pdf">Arquivo PDF do cardápio</option>
                    </select>
                  </div>
                  {form.menu_send_mode === "pdf" ? (
                    <div className="space-y-1.5">
                      <Label htmlFor="menu-pdf-url">Link público do arquivo PDF</Label>
                      <Input id="menu-pdf-url" value={form.menu_pdf_url} onChange={set("menu_pdf_url")} placeholder="https://.../cardapio-lord-burger.pdf" />
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <Label htmlFor="menu-link-url">Link do cardápio digital</Label>
                      <Input id="menu-link-url" value={form.menu_link_url} onChange={set("menu_link_url")} placeholder="https://lordburger.com.br" />
                    </div>
                  )}
                </div>
              </SectionCard>

              <SectionCard title="Automação de recuperação" description="Mensagens disparadas pelo robô sem intervenção">
                <div className="space-y-3.5">
                  <div className="rounded-xl border border-border px-3 py-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="pr-3">
                        <p className="text-[12.5px] font-semibold text-slate-800">Recuperação automática de carrinho abandonado</p>
                        <p className="text-[11px] text-slate-400">Se o cliente parar de responder, a IA retoma a conversa com um incentivo</p>
                      </div>
                      <Switch checked={form.cart_recovery} onCheckedChange={toggle("cart_recovery")} />
                    </div>
                    {form.cart_recovery && (
                      <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
                        <div className="space-y-1.5">
                          <Label htmlFor="recovery-minutes">Tempo de espera (min)</Label>
                          <Input id="recovery-minutes" value={form.cart_recovery_minutes} onChange={set("cart_recovery_minutes")} inputMode="numeric" />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="recovery-discount">Desconto automático (%)</Label>
                          <Input id="recovery-discount" value={form.cart_recovery_discount} onChange={set("cart_recovery_discount")} inputMode="decimal" />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl border border-border px-3 py-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="pr-3">
                        <p className="text-[12.5px] font-semibold text-slate-800">Disparo para clientes inativos há {form.inactive_days || 30} dias</p>
                        <p className="text-[11px] text-slate-400">Envia uma mensagem com cupom para quem não pede há um tempo</p>
                      </div>
                      <Switch checked={form.inactive_blast} onCheckedChange={toggle("inactive_blast")} />
                    </div>
                    {form.inactive_blast && (
                      <div className="mt-3 border-t border-slate-100 pt-3">
                        <div className="space-y-1.5">
                          <Label htmlFor="inactive-days">Dias sem pedido</Label>
                          <Input id="inactive-days" value={form.inactive_days} onChange={set("inactive_days")} inputMode="numeric" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </SectionCard>

              <button type="submit" className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-[12.5px] font-bold text-primary-foreground shadow-sm shadow-orange-500/25 transition hover:bg-orange-600">
                <Save className="h-3.5 w-3.5" />
                Salvar configurações
              </button>
            </form>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-start gap-2 rounded-2xl border border-orange-200/70 bg-orange-50 px-4 py-3">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
            <p className="text-[12px] leading-relaxed text-orange-800">
              Preview do WhatsApp: a IA responde usando o cardápio atual, o tom de voz e as instruções que você salvou.
            </p>
          </div>
          <AttendantChat config={form || config} products={products} />
        </div>
      </div>
    </div>
  );
}
