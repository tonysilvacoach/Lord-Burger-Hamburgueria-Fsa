import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { attendantReply } from "@/lib/ai-fns";
import { brl } from "@/lib/format";
import { cn } from "@/lib/utils";

const buildMenu = (products) =>
  (products || [])
    .filter((product) => product.available !== false)
    .map((product) => `${product.name} | ${product.description || ""} | ${brl(product.price)}`)
    .join("\n");

export default function AttendantChat({ config, products }) {
  const reply = useServerFn(attendantReply);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    setMessages([
      {
        role: "assistant",
        content:
          config?.welcome_message ||
          "Oi! Sou o atendente virtual da loja. Quer ver o cardápio ou já quer fazer seu pedido?",
      },
    ]);
  }, [config?.welcome_message]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  const send = async (event) => {
    event.preventDefault();
    const text = input.trim();
    if (!text || sending) return;

    const history = messages.slice(-8);
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setSending(true);

    try {
      const result = await reply({
        data: {
          message: text,
          menu: buildMenu(products),
          aiName: config?.ai_name,
          tone: config?.ai_tone,
          instructions: config?.ai_instructions,
          history: history.map(({ role, content }) => ({ role, content })),
        },
      });
      setMessages((prev) => [...prev, { role: "assistant", content: result?.reply || "..." }]);
    } catch (error) {
      toast.error("Não foi possível responder agora. Tente novamente.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-[460px] flex-col overflow-hidden rounded-2xl border border-border bg-[#EBE7E1]">
      <div className="flex items-center gap-2.5 border-b border-black/5 bg-[#075E54] px-3.5 py-2.5 text-white">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-white/15">
          <Sparkles className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-[12.5px] font-semibold">{config?.ai_name || "Atendente IA"}</p>
          <p className="text-[10.5px] text-white/70">
            {sending ? "digitando..." : "online · responde na hora"}
          </p>
        </div>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto px-3 py-3">
        {messages.map((message, index) => (
          <div
            key={index}
            className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}
          >
            <p
              className={cn(
                "max-w-[85%] rounded-xl px-2.5 py-1.5 text-[12px] leading-snug shadow-sm",
                message.role === "user"
                  ? "rounded-br-sm bg-[#DCF8C6] text-slate-800"
                  : "rounded-bl-sm bg-white text-slate-700",
              )}
            >
              {message.content}
            </p>
          </div>
        ))}
        {sending && (
          <div className="flex justify-start">
            <p className="rounded-xl rounded-bl-sm bg-white px-3 py-2 text-[12px] text-slate-400">digitando…</p>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={send} className="flex items-center gap-2 border-t border-black/5 bg-white/80 px-2.5 py-2">
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Escreva como um cliente..."
          className="h-9 flex-1 rounded-full bg-slate-100 px-3.5 text-[12.5px] outline-none placeholder:text-slate-400"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="grid h-9 w-9 place-items-center rounded-full bg-[#075E54] text-white transition disabled:opacity-40"
          aria-label="Enviar mensagem"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}