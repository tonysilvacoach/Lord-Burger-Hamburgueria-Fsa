import { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";

const asArray = (result) => (Array.isArray(result) ? result : result?.items || []);

export const daysActive = (campaign, now = Date.now()) => {
  const from = new Date(campaign.created_date || now).getTime();
  const until = campaign.status === "ativo" ? now : new Date(campaign.updated_date || campaign.created_date || now).getTime();
  return Math.max(1, Math.ceil((until - from) / 86400000));
};

export default function useAdsData() {
  const [campaigns, setCampaigns] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([
      base44.entities.Campaign.filter({ kind: "trafego" }),
      base44.entities.AdEvent.list("-created_date", 500),
    ])
      .then(([campaignRows, eventRows]) => {
        if (!active) return;
        setCampaigns(asArray(campaignRows));
        setEvents(asArray(eventRows));
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tick]);

  const stats = useMemo(() => {
    const now = Date.now();
    const list = campaigns.map((campaign) => {
      const slug = campaign.utm_campaign || "";
      const own = slug ? events.filter((event) => event.campaign === slug) : [];
      const views = own.filter((event) => event.type === "view_content");
      const purchases = own.filter((event) => event.type === "purchase");
      const revenue = purchases.reduce((sum, event) => sum + Number(event.value || 0), 0);
      const spend = Number(campaign.budget || 0) * daysActive(campaign, now);
      return {
        ...campaign,
        clicks: views.length,
        orders: purchases.length,
        revenue,
        reach: new Set(views.map((event) => event.session_id || event.id)).size,
        spend,
        roas: spend ? revenue / spend : 0,
        cpa: purchases.length ? spend / purchases.length : 0,
      };
    });

    const totals = list.reduce(
      (acc, item) => ({
        spend: acc.spend + item.spend,
        reach: acc.reach + item.reach,
        clicks: acc.clicks + item.clicks,
        orders: acc.orders + item.orders,
        revenue: acc.revenue + item.revenue,
      }),
      { spend: 0, reach: 0, clicks: 0, orders: 0, revenue: 0 },
    );

    return {
      list,
      totals: {
        ...totals,
        roas: totals.spend ? totals.revenue / totals.spend : 0,
        cpa: totals.orders ? totals.spend / totals.orders : 0,
      },
    };
  }, [campaigns, events]);

  return { campaigns, setCampaigns, events, loading, stats, reload: () => setTick((value) => value + 1) };
}