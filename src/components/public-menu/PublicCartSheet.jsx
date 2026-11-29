import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, MessageCircle, Minus, Plus, Trash2 } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { submitOrder } from "@/lib/menu-fns";
import { brl, whatsappLink } from "@/lib/format";
import { firePixelEvent, getUtm } from "@/lib/tracking";
import { cn } from "@/lib/utils";

const PAYMENTS = [
  { value: "pix", label: "Pix", enabled: (payments) => payments.pix },
  { value: "cartao", label: "Cartão na entrega", enabled: (payments) => payments.card },
  { value: "dinheiro", label: "Dinheiro", enabled: (payments) => payments.cash },
];

const inputClass =
  "h-10 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none transition focus:border-primary/40 focus:ring-4 focus:ring-primary/10";

export default function PublicCartSheet({ open, onOpenChange, cart, store, onQty, onClear }) {
  const sendOrder = useServerFn(submitOrder);
  const [form, setForm] = useState(() => ({
    name: "",
    phone: "",
    mode: store.order_delivery ? "delivery" : "pickup",
    street: "",
    number: "",
    complement: "",
    district: "",
    city: store.city || "",
    zip: "",
    payment: PAYMENTS.find((option) => option.enabled(store.payments))?.value || "dinheiro",
    change_for: "",
    note: "",
  }));
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const freeAbove = Number(store.free_delivery_above || 0);
  const deliveryFee =
    form.mode === "pickup" ? 0 : freeAbove > 0 && subtotal >= freeAbove ? 0 : Number(store.delivery_fee || 0);
  const total = subtotal + deliveryFee;
  const belowMin = Number(store.min_order || 0) > 0 && subtotal < Number(store.min_order);

  const close = (next) => {
    onOpenChange(next);
    if (!next) {
      setDone(null);
      setError("");
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.name.trim().length < 2) return setError("Informe seu nome.");
    if (form.phone.replace(/\D/g, "").length < 10) return setError("Informe um WhatsApp com DDD.");
    if (form.mode === "delivery" && (!form.street.trim() || !form.number.trim() || !form.district.trim())) {
      return setError("Complete o endereço de entrega.");
    }

    setSending(true);
    try {
      const result = await sendOrder({
        data: {
          items: cart.map((item) => ({ product_id: item.id, qty: item.qty })),
          customer_name: form.name.trim(),
          phone: form.phone.trim(),
          mode: form.mode,
          address:
            form.mode === "delivery"
              ? {
                  street: form.street.trim(),
                  number: form.number.trim(),
                  complement: form.complement.trim(),
                  district: form.district.trim(),
                  city: form.city.trim(),
                  zip: form.zip.trim(),
                }
              : undefined,
          payment_method: form.payment,
          change_for: form.payment === "dinheiro" && form.change_for ? Number(form.change_for) : undefined,
          note: form.note.trim() || undefined,
          utm: getUtm(),
        },
      });

      if (!result?.ok) {
        setError(result?.message || "Não foi possível enviar o pedido.");
        return;
      }
      firePixelEvent("purchase", { value: result.total, currency: "BRL" });
      setDone(result);
      onClear();
    } catch (submitError) {
      setError("Não foi possível enviar o pedido. Tente novamente.");
    } finally {
      setSending(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={close}>
      <SheetContent className="flex w-full flex-col gap-0 border-l border-border p-0 sm:max-w-[440px]">
        <SheetHeader className="border-b border-border px-5 py-4 text-left">
          <SheetTitle className="font-heading text-[16px] font-extrabold text-slate-900">
            {done ? "Pedido enviado" : "Seu pedido"}
          </SheetTitle>
        </SheetHeader>

        {done ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-7 w-7" />
            </span>
            <h3 className="font-heading text-lg font-extrabold text-slate-900">Pedido #{done.number} recebido</h3>
            <p className="text-[12.5px] leading-relaxed text-slate-500">
              A loja já foi avisada e vai confirmar pelo seu WhatsApp. Total de {brl(done.total)}.
            </p>
            {store.whatsapp && (
              <a
                href={whatsappLink(store.whatsapp)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-500 px-4 text-[12.5px] font-bold text-white transition hover:bg-emerald-600"
              >
                <MessageCircle className="h-4 w-4" />
                Falar com a loja
              </a>
            )}
            <button
              type="button"
              onClick={() => close(false)}
              className="text-[12px] font-semibold text-slate-500 underline-offset-2 hover:underline"
            >
              Fazer outro pedido
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="thin-scrollbar flex-1 space-y-4 overflow-y-auto px-5 py-4">
              <section className="space-y-2">
                {cart.length === 0 && (
                  <p className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-[12px] text-slate-400">
                    Seu carrinho está vazio.
                  </p>
                )}
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center gap-2.5 rounded-xl border border-border bg-white p-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-semibold text-slate-900">{item.name}</p>
                      <p className="text-[11.5px] text-slate-500">{brl(item.price)} un.</p>
                    </div>
                    <div className="flex items-center gap-1 rounded-full border border-border px-1">
                      <button
                        type="button"
                        onClick={() => onQty(item.id, -1)}
                        aria-label={`Remover uma unidade de ${item.name}`}
                        className="grid h-6 w-6 place-items-center rounded-full text-slate-500 hover:bg-slate-100"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-4 text-center text-[11.5px] font-bold text-slate-900">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => onQty(item.id, 1)}
                        aria-label={`Adicionar uma unidade de ${item.name}`}
                        className="grid h-6 w-6 place-items-center rounded-full text-slate-500 hover:bg-slate-100"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <span className="w-16 text-right text-[12px] font-bold text-slate-900">
                      {brl(item.price * item.qty)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onQty(item.id, -item.qty)}
                      aria-label={`Excluir ${item.name}`}
                      className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </section>

              {store.order_delivery && store.order_pickup && (
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: "delivery", label: "Entrega" },
                    { value: "pickup", label: "Retirar na loja" },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => set("mode", option.value)}
                      className={cn(
                        "h-9 rounded-xl border text-[12px] font-semibold transition",
                        form.mode === option.value
                          ? "border-primary bg-accent text-accent-foreground"
                          : "border-border text-slate-600 hover:bg-slate-50",
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <Field label="Seu nome" id="pub-name">
                  <input id="pub-name" value={form.name} onChange={(event) => set("name", event.target.value)} placeholder="Como podemos te chamar" className={inputClass} />
                </Field>
                <Field label="WhatsApp" id="pub-phone">
                  <input id="pub-phone" value={form.phone} onChange={(event) => set("phone", event.target.value)} placeholder="(61) 9 9999-0000" inputMode="tel" className={inputClass} />
                </Field>
              </div>

              {form.mode === "delivery" && (
                <div className="space-y-2">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <Field label="Rua" id="pub-street">
                        <input id="pub-street" value={form.street} onChange={(event) => set("street", event.target.value)} className={inputClass} />
                      </Field>
                    </div>
                    <Field label="Número" id="pub-number">
                      <input id="pub-number" value={form.number} onChange={(event) => set("number", event.target.value)} className={inputClass} />
                    </Field>
                  </div>
                  <Field label="Complemento" id="pub-complement">
                    <input id="pub-complement" value={form.complement} onChange={(event) => set("complement", event.target.value)} placeholder="Apto, bloco (opcional)" className={inputClass} />
                  </Field>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Bairro" id="pub-district">
                      <input id="pub-district" value={form.district} onChange={(event) => set("district", event.target.value)} className={inputClass} />
                    </Field>
                    <Field label="Cidade" id="pub-city">
                      <input id="pub-city" value={form.city} onChange={(event) => set("city", event.target.value)} className={inputClass} />
                    </Field>
                  </div>
                </div>
              )}

              <div>
                <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">Pagamento</p>
                <div className="grid grid-cols-3 gap-2">
                  {PAYMENTS.filter((option) => option.enabled(store.payments)).map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => set("payment", option.value)}
                      className={cn(
                        "h-9 rounded-xl border text-[11.5px] font-semibold transition",
                        form.payment === option.value
                          ? "border-primary bg-accent text-accent-foreground"
                          : "border-border text-slate-600 hover:bg-slate-50",
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                {form.payment === "dinheiro" && (
                  <div className="mt-2">
                    <Field label="Troco para" id="pub-change">
                      <input id="pub-change" value={form.change_for} onChange={(event) => set("change_for", event.target.value)} placeholder="Ex.: 100" inputMode="decimal" className={inputClass} />
                    </Field>
                  </div>
                )}
              </div>

              <Field label="Observação" id="pub-note">
                <textarea
                  id="pub-note"
                  value={form.note}
                  onChange={(event) => set("note", event.target.value)}
                  rows={2}
                  placeholder="Sem cebola, ponto da carne..."
                  className="w-full resize-none rounded-xl border border-border px-3 py-2 text-[12.5px] outline-none transition focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
                />
              </Field>
            </div>

            <div className="space-y-2 border-t border-border bg-white px-5 py-4">
              <div className="flex justify-between text-[12px] text-slate-500">
                <span>Subtotal</span>
                <span className="font-medium text-slate-700">{brl(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[12px] text-slate-500">
                <span>{form.mode === "pickup" ? "Retirada no balcão" : "Taxa de entrega"}</span>
                <span className="font-medium text-slate-700">{deliveryFee === 0 ? "Grátis" : brl(deliveryFee)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-2">
                <span className="text-[12.5px] font-semibold text-slate-900">Total</span>
                <span className="font-heading text-base font-extrabold text-slate-900">{brl(total)}</span>
              </div>

              {belowMin && (
                <p className="rounded-lg bg-amber-50 px-3 py-2 text-[11.5px] font-semibold text-amber-700">
                  Pedido mínimo de {brl(store.min_order)}. Faltam {brl(store.min_order - subtotal)}.
                </p>
              )}
              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-[11.5px] font-semibold text-red-600">{error}</p>
              )}

              <button
                type="submit"
                disabled={sending || cart.length === 0 || belowMin || !store.open_now || !store.accept_orders}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#D4AF37] bg-[#111111] text-[13px] font-bold text-[#FACC15] transition hover:bg-[#1c1c1c] disabled:opacity-50"
              >
                {sending && <Loader2 className="h-4 w-4 animate-spin" />}
                {sending ? "Enviando pedido..." : "Enviar pedido"}
              </button>
            </div>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Field({ label, id, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
        {label}
      </label>
      {children}
    </div>
  );
}