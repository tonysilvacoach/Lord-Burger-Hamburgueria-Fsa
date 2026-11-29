import {
  BarChart3,
  Bike,
  BookOpen,
  ClipboardList,
  Instagram,
  LayoutDashboard,
  Link2,
  Send,
  Settings,
  Tag,
  TrendingUp,
  Truck,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";

export const NAV_MODULES = [
  {
    key: "gestao",
    label: "Gestão",
    icon: LayoutDashboard,
    children: [
      { to: "/gestao/agents", label: "Agents" },
      { to: "/gestao/plano-uso", label: "Plano e uso" },
      { to: "/gestao/qualidade", label: "Qualidade" },
      { to: "/gestao/dre", label: "DRE" },
    ],
  },
  {
    key: "relatorios",
    label: "Relatórios",
    icon: BarChart3,
    children: [
      { to: "/resultados", label: "Resumo" },
      { to: "/resultados/vendas", label: "Vendas" },
      { to: "/resultados/historico", label: "Histórico de pedidos" },
      { to: "/resultados/cardapio", label: "Cardápio" },
      { to: "/resultados/clientes", label: "Clientes" },
      { to: "/resultados/qualidade", label: "Qualidade" },
      { to: "/resultados/atendimento", label: "Atendimento" },
      { to: "/resultados/indicacoes", label: "Indicações" },
      { to: "/resultados/cupons", label: "Cupons" },
      { to: "/resultados/utm", label: "UTM" },
      { to: "/resultados/produtos", label: "Produtos" },
      { to: "/resultados/feedbacks", label: "Feedbacks" },
    ],
  },
  { key: "pedidos", label: "Gestor de pedidos", icon: ClipboardList, to: "/", badgeKey: "orders", sound: true },
  {
    key: "atendimento",
    label: "Atendimento",
    icon: Send,
    children: [
      { to: "/atendimento-ia", label: "Configurações" },
      { to: "/atendimento/base-conhecimento", label: "Base de conhecimento" },
      { to: "/atendimento/automacoes", label: "Automações" },
      { to: "/atendimento/contatos", label: "Contatos" },
      { to: "/atendimento/notificacoes", label: "Notificações" },
    ],
  },
  { key: "cardapio", label: "Editor de cardápio", icon: UtensilsCrossed, to: "/cardapio" },
  { key: "cupons", label: "Cupons", icon: Tag, to: "/marketing" },
  {
    key: "disparos",
    label: "Disparos e fidelização",
    icon: Send,
    children: [
      { to: "/disparos", label: "Disparos no WhatsApp" },
      { to: "/fidelidade", label: "Fidelidade" },
    ],
  },
  {
    key: "trafego",
    label: "Tráfego Pago",
    icon: TrendingUp,
    children: [
      { to: "/trafego-pago", label: "Visão geral" },
      { to: "/trafego-pago/criador", label: "Criador de anúncios" },
      { to: "/trafego-pago/segmentacao", label: "Segmentação e destino" },
      { to: "/trafego-pago/conexoes", label: "Conexões e rastreamento" },
    ],
  },
  {
    key: "social",
    label: "Social Media",
    icon: Instagram,
    children: [
      { to: "/social-media", label: "Calendário e aprovação" },
      { to: "/social-media/gerador", label: "Gerador de posts" },
    ],
  },
  {
    key: "loja",
    label: "Administrar loja",
    icon: Settings,
    children: [
      { to: "/configuracoes", label: "Loja" },
      { to: "/loja/pedidos", label: "Pedidos" },
      { to: "/loja/horarios", label: "Horários" },
      { to: "/entregas", label: "Entrega" },
      { to: "/loja/pagamento", label: "Pagamento" },
      { to: "/loja/kds", label: "KDS" },
      { to: "/loja/impressao", label: "Impressão" },
      { to: "/cozinha", label: "Cozinha (KDS)" },
      { to: "/tela-entrega", label: "Tela de entrega (TV)" },
      { to: "/loja/nota-fiscal", label: "Nota fiscal" },
      { to: "/loja/usuarios", label: "Usuários" },
      { to: "/loja/custos-fixos", label: "Custos fixos" },
    ],
  },
  {
    key: "motoboys",
    label: "Motoboys",
    icon: Bike,
    children: [
      { to: "/motoboys", label: "Equipe" },
      { to: "/motoboys/pagamento", label: "Pagamento" },
      { to: "/motoboys/app", label: "App do motoboy" },
      { to: "/motoboys/configuracoes", label: "Configurações" },
    ],
  },
  {
    key: "financeiro",
    label: "Financeiro",
    icon: Wallet,
    children: [
      { to: "/financeiro", label: "Extrato" },
      { to: "/financeiro/custos-fixos", label: "Custos fixos" },
      { to: "/financeiro/assinatura", label: "Assinatura" },
      { to: "/financeiro/configuracoes", label: "Configurações" },
    ],
  },
  { key: "integracoes", label: "Integrações", icon: Link2, to: "/integracoes" },
  { key: "novidades", label: "Novidades & Tutoriais", icon: BookOpen, to: "/novidades" },
];

export const PAGE_TITLES = NAV_MODULES.reduce((acc, module) => {
  if (module.to) acc[module.to] = module.label;
  (module.children || []).forEach((child) => {
    acc[child.to] = `${module.label} · ${child.label}`;
  });
  return acc;
}, {});

export const QUICK_LINKS = {
  cardapio: { to: "/cardapio", label: "Novo produto", icon: UtensilsCrossed },
  cupom: { to: "/marketing", label: "Novo cupom", icon: Tag },
  pedido: { to: "/", label: "Ver pedidos", icon: ClipboardList },
  entregas: { to: "/entregas", label: "Zonas de entrega", icon: Truck },
  megafone: { to: "/disparos", label: "Nova campanha", icon: Send },
};