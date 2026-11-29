import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

export default function useOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    base44.entities.Order.list("-created_date", 200).then((items) => {
      if (!active) return;
      setOrders(items);
      setLoading(false);
    });

    const unsubscribe = base44.entities.Order.subscribe((event) => {
      setOrders((prev) => {
        if (event.type === "create") {
          if (prev.some((order) => order.id === event.id)) return prev;
          return [event.data, ...prev];
        }
        if (event.type === "update") {
          return prev.map((order) => (order.id === event.id ? { ...order, ...event.data } : order));
        }
        if (event.type === "delete") {
          return prev.filter((order) => order.id !== event.id);
        }
        return prev;
      });
    });

    return () => {
      active = false;
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, []);

  return { orders, loading, setOrders };
}