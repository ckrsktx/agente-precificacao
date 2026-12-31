import type { ItemCusto, Parametros } from "./pricing";

export interface CanalPreset {
  id: string;
  nome: string;
  comissaoPct: number;
  cartaoPct: number;
  freteGratisUnit: number;
  dica: string;
}

/**
 * Taxas médias praticadas no mercado brasileiro (referência 2026).
 * São valores de partida: cada vendedor deve confirmar a sua taxa real
 * no painel do canal (elas mudam por categoria, reputação e faixa de preço).
 */
export const CANAIS: CanalPreset[] = [
  {
    id: "propria",
    nome: "Loja própria / WhatsApp",
    comissaoPct: 0,
    cartaoPct: 3.99,
    freteGratisUnit: 0,
    dica: "Sem comissão de marketplace, mas você paga a maquininha e atrai o cliente.",
  },
  {
    id: "instagram",
    nome: "Instagram / Direct",
    comissaoPct: 0,
    cartaoPct: 3.99,
    freteGratisUnit: 0,
    dica: "Venda social: custo é tráfego e tempo de atendimento.",
  },
  {
    id: "ml-classico",
    nome: "Mercado Livre Clássico",
    comissaoPct: 14,
    cartaoPct: 0,
    freteGratisUnit: 0,
    dica: "Comissão já inclui o processamento do pagamento.",
  },
  {
    id: "ml-premium",
    nome: "Mercado Livre Premium",
    comissaoPct: 19,
    cartaoPct: 0,
    freteGratisUnit: 0,
    dica: "Mais exposição e parcelamento sem juros: a comissão sobe junto.",
  },
  {
    id: "shopee",
    nome: "Shopee",
    comissaoPct: 14,
    cartaoPct: 0,
    freteGratisUnit: 4,
    dica: "Além da comissão, considere a taxa fixa por item e o frete subsidiado.",
  },
  {
    id: "amazon",
    nome: "Amazon",
    comissaoPct: 15,
    cartaoPct: 0,
    freteGratisUnit: 0,
    dica: "Comissão por categoria; FBA adiciona logística e armazenagem.",
  },
  {
    id: "shein",
    nome: "Shein Marketplace",
    comissaoPct: 16,
    cartaoPct: 0,
    freteGratisUnit: 0,
    dica: "Categoria moda com exigência forte de preço competitivo.",
  },
  {
    id: "tiktok",
    nome: "TikTok Shop",
    comissaoPct: 12,
    cartaoPct: 0,
    freteGratisUnit: 0,
    dica: "Comissão menor, porém com custo de criador/afiliado por venda.",
  },
  {
    id: "atacado",
    nome: "Atacado / multimarcas",
    comissaoPct: 0,
    cartaoPct: 1.5,
    freteGratisUnit: 0,
    dica: "Venda em volume com prazo: embuta o custo financeiro do recebível.",
  },
];

export interface ImpostoPreset {
  id: string;
  nome: string;
  pct: number;
  detalhe: string;
}

export const IMPOSTOS: ImpostoPreset[] = [
  { id: "mei", nome: "MEI", pct: 0, detalhe: "DAS fixo mensal, não entra no % da venda" },
  { id: "simples1", nome: "Simples 1ª faixa", pct: 4, detalhe: "Até R$ 180 mil/ano" },
  { id: "simples2", nome: "Simples 2ª faixa", pct: 7.3, detalhe: "R$ 180 mil a 360 mil/ano" },
  { id: "simples3", nome: "Simples 3ª faixa", pct: 9.5, detalhe: "R$ 360 mil a 720 mil/ano" },
  { id: "simples4", nome: "Simples 4ª faixa", pct: 10.7, detalhe: "R$ 720 mil a 1,8 mi/ano" },
  { id: "presumido", nome: "Lucro Presumido", pct: 15.5, detalhe: "Tributos federais + ICMS/DIFAL estimados" },
  { id: "nenhum", nome: "Sem imposto", pct: 0, detalhe: "Somente para simulação" },
];

export const ITENS_SUGERIDOS: Array<{ nome: string; tipo: ItemCusto["tipo"]; valor: number }> = [
  { nome: "Tecido + ribana (com frete)", tipo: "lote", valor: 1200 },
  { nome: "Corte e costura", tipo: "lote", valor: 900 },
  { nome: "Estampas (DTF / silk)", tipo: "lote", valor: 350 },
  { nome: "Etiquetas e tags", tipo: "lote", valor: 120 },
  { nome: "Adesivos de marca", tipo: "lote", valor: 60 },
  { nome: "Embalagem individual", tipo: "unidade", valor: 2.5 },
  { nome: "Sacola / caixa de envio", tipo: "unidade", valor: 1.8 },
  { nome: "Fotografia e modelo", tipo: "lote", valor: 400 },
  { nome: "Modelagem / molde", tipo: "lote", valor: 300 },
  { nome: "Frete de insumos", tipo: "lote", valor: 85 },
];

export const PARAMETROS_INICIAIS: Parametros = {
  quantidade: 50,
  itens: [
    { id: "tecido", nome: "Tecido + ribana (com frete)", valor: 1200, tipo: "lote" },
    { id: "costura", nome: "Corte e costura", valor: 900, tipo: "lote" },
    { id: "estampa", nome: "Estampas (DTF / silk)", valor: 350, tipo: "lote" },
    { id: "tags", nome: "Etiquetas e tags", valor: 120, tipo: "lote" },
    { id: "adesivos", nome: "Adesivos de marca", valor: 60, tipo: "lote" },
    { id: "embalagem", nome: "Embalagem individual", valor: 2.5, tipo: "unidade" },
  ],
  comissaoPct: 0,
  cartaoPct: 3.99,
  impostoPct: 7.3,
  outrosPct: 0,
  freteGratisUnit: 0,
  margemAlvoPct: 35,
  markupAlvo: 2.5,
  custosFixosMensais: 3500,
  diasEstoque: 45,
  precoMedioMercado: 129.9,
  selicAnualPct: 15,
  ipca12mPct: 4.5,
};

export const GUIA_MARKUP = [
  {
    faixa: "1,5x a 1,9x",
    titulo: "Liquidação agressiva",
    descricao:
      "Fim de estação, queima de estoque, produto encalhado ou Black Friday. Margem apertada, giro rápido. Nunca como preço habitual.",
    cor: "from-rose-500/20 to-rose-500/5",
  },
  {
    faixa: "2,2x a 2,7x",
    titulo: "Preço normal / referência",
    descricao:
      "Venda do dia a dia no preço cheio. Cobre custos e garante lucro saudável para a confecção.",
    cor: "from-emerald-500/20 to-emerald-500/5",
  },
  {
    faixa: "2,8x a 3,5x",
    titulo: "Acima da média",
    descricao:
      "Peça exclusiva, lançamento, edição limitada ou material premium. Funciona com marca e acabamento claros.",
    cor: "from-sky-500/20 to-sky-500/5",
  },
  {
    faixa: "3,6x a 4,5x",
    titulo: "Premium máximo",
    descricao:
      "Coleção cápsula, peça de grife, Natal, estoque limitado. Exige posicionamento de marca já construído.",
    cor: "from-violet-500/20 to-violet-500/5",
  },
];
