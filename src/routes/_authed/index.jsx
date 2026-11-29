import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import OrderBoardColumn from "@/components/orders/OrderBoardColumn";
import OrderFilters from "@/components/orders/OrderFilters";
import OrderDrawer from "@/components/orders/OrderDrawer";
import useOrders from "@/hooks/useOrders";
import useNewOrderSound from "@/hooks/useNewOrderSound";
import { STATUS_KEYS, STATUS_META } from "@/lib/format";

export const Route = createFileRoute("/_authed/")({
  validateSearch: (search) => ({ q: typeof search.q === "string" ? search.q : undefined }),
  component: OrdersPage,
});

function OrdersPage() {
  const { q } = Route.useSearch();
  const { orders, loading, setOrders } = useOrders();
  useNewOrderSound();
  const [channel, setChannel] = useState("todos");
  const [query, setQuery] = useState(q ?? "");
  const [now, setNow] = useState(() => Date.now());
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (q !== undefined) setQuery(q);
  }, [q]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (channel !== "todos" && order.channel !== channel) return false;
      if (!term) return true;
      return (
        String(order.number).includes(term) ||
        (order.customer_name || "").toLowerCase().includes(term) ||
        (order.items || []).some((item) => (item.name || "").toLowerCase().includes(term))
      );
    });
  }, [orders, channel, query]);

  const move = async (id, status) => {
    const order = orders.find((item) => item.id === id);
    setOrders((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
    try {
      await base44.entities.Order.update(id, { status });
      if (order) toast.success(`Pedido #${order.number} → ${STATUS_META[status].label}`);
    } catch (error) {
      toast.error("Não foi possível mover o pedido. Tente novamente.");
    }
  };

  const selected = orders.find((order) => order.id === openId) ?? null;

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <div className="shrink-0 border-b border-border bg-background/70 px-4 py-3 lg:px-6">
        <OrderFilters
          channel={channel}
          onChannel={setChannel}
          query={query}
          onQuery={setQuery}
          count={filtered.length}
        />
      </div>

      <div className="thin-scrollbar flex-1 overflow-x-auto overflow-y-hidden px-4 py-4 lg:px-6">
        {loading ? (
          <div className="flex h-full min-w-max gap-3.5">
            {STATUS_KEYS.map((status) => (
              <div
                key={status}
                className="h-full w-[300px] shrink-0 animate-pulse rounded-2xl border border-border bg-slate-100/60"
              />
            ))}
          </div>
        ) : (
          <div className="flex h-full min-w-max gap-3.5">
            {STATUS_KEYS.map((status) => (
              <OrderBoardColumn
                key={status}
                status={status}
                orders={filtered.filter((order) => order.status === status)}
                now={now}
                onOpen={(order) => setOpenId(order.id)}
                onMove={move}
              />
            ))}
          </div>
        )}
      </div>

      <OrderDrawer
        order={selected}
        open={Boolean(selected)}
        onOpenChange={(next) => setOpenId(next ? openId : null)}
        now={now}
        onMove={move}
      />
    </div>
  );
}