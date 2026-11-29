import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

export default function useReportData() {
  const [data, setData] = useState({ orders: [], coupons: [], reviews: [], loading: true });

  useEffect(() => {
    let active = true;

    Promise.all([
      base44.entities.Order.list("-placed_at", 500),
      base44.entities.Coupon.list("-created_date", 100),
      base44.entities.Review.list("-created_date", 100),
    ]).then(([orders, coupons, reviews]) => {
      if (!active) return;
      setData({ orders, coupons, reviews, loading: false });
    });

    return () => {
      active = false;
    };
  }, []);

  return data;
}