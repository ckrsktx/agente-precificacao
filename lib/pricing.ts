/**
 * Motor de precificação de mercado.
 *
 * Funções puras (sem estado, sem React, sem I/O) para que todo o cálculo
 * possa ser testado e reaproveitado no servidor ou no cliente.
 *
 * Conceitos usados:
 *  - Custo unitário: todos os custos do lote / quantidade de peças.
 *  - Custos variáveis (%): comissão do canal, taxa de cartão, imposto e outros.
 *  - Markup multiplicador: preço = custo * markup (não considera taxas).
 *  - Markup divisor (margem alvo): preço = custo / (1 - %variáveis - margem alvo).
 */

export type TipoCusto = "lote" | "unidade";

export interface ItemCusto {
  id: string;
  nome: string;
  valor: number;
  tipo: TipoCusto;
}

export interface Parametros {
  /** Peças produzidas no lote. */
  quantidade: number;
  itens: ItemCusto[];
  /** Comissão do canal de venda, em %. */
  comissaoPct: number;
  /** Taxa da maquininha / gateway de pagamento, em %. */
  cartaoPct: number;
  /** Imposto sobre a venda (Simples, MEI, Lucro Presumido), em %. */
  impostoPct: number;
  /** Outras taxas variáveis (antifraude, embalagem de envio...), em %. */
  outrosPct: number;
  /** Frete grátis subsidiado pela marca, em R$ por peça. */
  freteGratisUnit: number;
  /** Margem de lucro desejada sobre o preço de venda, em %. */
  margemAlvoPct: number;
  /** Markup multiplicador de referência (método tradicional da confecção). */
  markupAlvo: number;
  /** Custos fixos mensais da operação (aluguel, internet, pró-labore...). */
  custosFixosMensais: number;
  /** Prazo médio de giro do estoque, em dias (usado no custo financeiro). */
  diasEstoque: number;
  /** Preço médio praticado no mercado para peça equivalente (R$). */
  precoMedioMercado: number;
  /** Selic ao ano em % (vem da API de indicadores, mas fica editável). */
  selicAnualPct: number;
  /** IPCA acumulado em 12 meses, em % (vem da API de indicadores). */
  ipca12mPct: number;
}

export interface LinhaCusto {
  id: string;
  nome: string;
  valorUnitario: number;
  valorTotal: number;
  tipo: TipoCusto;
}

export interface FaixaSazonal {
  id: string;
  nome: string;
  emoji: string;
  liquidação: number;
  normal: number;
  acimaMedia: number;
  premium: number;
  estrategia: string;
}

export interface CenarioSazonal {
  id: string;
  epoca: string;
  emoji: string;
  faixa: "Liquidação" | "Normal" | "Acima da média" | "Premium";
  markup: number;
  preco: number;
  lucroUnitario: number;
  margemPct: number;
}

export interface ComparacaoMercado {
  precoMedio: number;
  precoSugerido: number;
  diferencaPct: number;
  posicao: "abaixo" | "na_media" | "acima";
  faixaMin: number;
  faixaMax: number;
  observacao: string;
}

export interface ResultadoPrecificacao {
  custoTotalLote: number;
  custoUnitario: number;
  custoBaseComFrete: number;
  linhas: LinhaCusto[];
  taxas: {
    comissaoPct: number;
    cartaoPct: number;
    impostoPct: number;
    outrosPct: number;
    totalPct: number;
  };
  precoMarkup: number;
  precoMargem: number;
  precoSugerido: number;
  precoGondola: number;
  markupEfetivo: number;
  lucroUnitario: number;
  margemRealPct: number;
  receitaLote: number;
  lucroLote: number;
  despesasVariaveisLote: number;
  pontosEquilibrio: number;
  descontoMaximoPct: number;
  descontoMaximoReais: number;
  custoFinanceiroUnit: number;
  precoCorrigidoIPCA: number;
  precoEmDolar: number;
  precoEmEuro: number;
  contribuicaoUnit: number;
  cenarios: CenarioSazonal[];
  comparacao: ComparacaoMercado;
  viavel: boolean;
  alertas: string[];
}

const num = (v: unknown): number => {
  const n = typeof v === "number" ? v : Number.parseFloat(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};

const arredondar = (valor: number, casas = 2): number => {
  const f = 10 ** casas;
  return Math.round((valor + Number.EPSILON) * f) / f;
};

export function custoUnitarioItens(itens: ItemCusto[], quantidade: number): LinhaCusto[] {
  const qtd = Math.max(1, num(quantidade));
  return itens.map((item) => {
    const valor = num(item.valor);
    const valorUnitario = item.tipo === "lote" ? valor / qtd : valor;
    return {
      id: item.id,
      nome: item.nome,
      tipo: item.tipo,
      valorUnitario: arredondar(valorUnitario, 4),
      valorTotal: arredondar(item.tipo === "lote" ? valor : valor * qtd, 2),
    };
  });
}

/** Preço de venda necessário para atingir uma margem líquida sobre o faturamento. */
export function precoParaMargem(
  custoBase: number,
  pctVariavel: number,
  margemPct: number,
): number {
  const pct = Math.max(0, Math.min(0.95, pctVariavel));
  const margem = Math.max(0, Math.min(0.95, margemPct));
  const denominador = 1 - pct - margem;
  if (denominador <= 0.01) return Number.POSITIVE_INFINITY;
  return custoBase / denominador;
}

/** Margem líquida obtida em um preço de venda qualquer. */
export function margemNoPreco(
  preco: number,
  custoBase: number,
  pctVariavel: number,
): { lucro: number; margemPct: number } {
  if (preco <= 0) return { lucro: 0, margemPct: 0 };
  const lucro = preco * (1 - pctVariavel) - custoBase;
  return { lucro: arredondar(lucro, 4), margemPct: arredondar((lucro / preco) * 100, 4) };
}

/** Arredonda para o preço de gôndola mais próximo terminado em ,90. */
export function precoGondola(preco: number): number {
  if (!Number.isFinite(preco) || preco <= 0) return 0;
  const dezena = Math.round(preco / 10);
  const candidato = dezena * 10 - 0.1;
  return arredondar(candidato > 0 ? candidato : preco, 2);
}

export function calcular(params: Parametros): ResultadoPrecificacao {
  const quantidade = Math.max(1, Math.round(num(params.quantidade)) || 1);
  const itens = Array.isArray(params.itens) ? params.itens : [];
  const linhas = custoUnitarioItens(itens, quantidade);

  const custoTotalLote = arredondar(
    linhas.reduce((acc, l) => acc + l.valorTotal, 0),
    2,
  );
  const custoUnitario = arredondar(custoTotalLote / quantidade, 4);
  const freteGratisUnit = Math.max(0, num(params.freteGratisUnit));
  const custoBaseComFrete = arredondar(custoUnitario + freteGratisUnit, 4);

  const comissaoPct = Math.max(0, num(params.comissaoPct));
  const cartaoPct = Math.max(0, num(params.cartaoPct));
  const impostoPct = Math.max(0, num(params.impostoPct));
  const outrosPct = Math.max(0, num(params.outrosPct));
  const totalPct = comissaoPct + cartaoPct + impostoPct + outrosPct;
  const pctVariavel = totalPct / 100;

  const margemAlvoPct = Math.max(0, Math.min(80, num(params.margemAlvoPct)));
  const markupAlvo = Math.max(1, num(params.markupAlvo) || 1);

  const precoMarkup = arredondar(custoBaseComFrete * markupAlvo, 2);
  const precoMargemBruto = precoParaMargem(custoBaseComFrete, pctVariavel, margemAlvoPct / 100);
  const precoMargem = Number.isFinite(precoMargemBruto) ? arredondar(precoMargemBruto, 2) : 0;

  // O preço sugerido é o método de margem (mais seguro). Se ele for inviável,
  // cai para o markup e sinaliza o problema nos alertas.
  const precoSugerido = precoMargem > 0 ? precoMargem : precoMarkup;
  const precoGondolaCalculado = precoGondola(precoSugerido);

  const { lucro: lucroUnitario, margemPct: margemRealPct } = margemNoPreco(
    precoSugerido,
    custoBaseComFrete,
    pctVariavel,
  );

  const markupEfetivo = custoBaseComFrete > 0 ? arredondar(precoSugerido / custoBaseComFrete, 2) : 0;
  const receitaLote = arredondar(precoSugerido * quantidade, 2);
  const despesasVariaveisLote = arredondar(receitaLote * pctVariavel, 2);
  const lucroLote = arredondar(lucroUnitario * quantidade, 2);

  const custosFixosMensais = Math.max(0, num(params.custosFixosMensais));
  const pontosEquilibrio =
    lucroUnitario > 0 ? Math.ceil(custosFixosMensais / lucroUnitario) : 0;

  // Desconto máximo até o ponto de equilíbrio (lucro = 0).
  const precoMinimo = pctVariavel < 1 ? custoBaseComFrete / (1 - pctVariavel) : custoBaseComFrete;
  const descontoMaximoReais = arredondar(Math.max(0, precoSugerido - precoMinimo), 2);
  const descontoMaximoPct = precoSugerido > 0 ? arredondar((descontoMaximoReais / precoSugerido) * 100, 2) : 0;

  const diasEstoque = Math.max(0, num(params.diasEstoque));
  const selic = Math.max(0, num(params.selicAnualPct));
  const custoFinanceiroUnit = arredondar(custoUnitario * (selic / 100) * (diasEstoque / 365), 4);

  const ipca12m = Math.max(-50, num(params.ipca12mPct));
  const precoCorrigidoIPCA = arredondar(precoSugerido * (1 + ipca12m / 100), 2);

  const cenarios = gerarCenarios(baseParaCenarios(params), pctVariavel, custoBaseComFrete);

  const precoMedio = Math.max(0, num(params.precoMedioMercado));
  const comparacao = compararComMercado(precoSugerido, precoMedio, margemRealPct);

  const alertas = gerarAlertas({
    totalPct,
    margemRealPct,
    margemAlvoPct,
    descontoMaximoPct,
    comparacao,
    lucroUnitario,
    precoSugerido,
  });

  return {
    custoTotalLote,
    custoUnitario,
    custoBaseComFrete,
    linhas,
    taxas: { comissaoPct, cartaoPct, impostoPct, outrosPct, totalPct: arredondar(totalPct, 2) },
    precoMarkup,
    precoMargem,
    precoSugerido,
    precoGondola: precoGondolaCalculado,
    markupEfetivo,
    lucroUnitario: arredondar(lucroUnitario, 2),
    margemRealPct: arredondar(margemRealPct, 2),
    receitaLote,
    lucroLote,
    despesasVariaveisLote,
    pontosEquilibrio,
    descontoMaximoPct,
    descontoMaximoReais,
    custoFinanceiroUnit,
    precoCorrigidoIPCA,
    precoEmDolar: 0,
    precoEmEuro: 0,
    contribuicaoUnit: arredondar(precoSugerido * (1 - pctVariavel) - custoBaseComFrete + freteGratisUnit, 2),
    cenarios,
    comparacao,
    viavel: Number.isFinite(precoMargemBruto) && lucroUnitario > 0,
    alertas,
  };
}

/** Aplica a conversão de moeda depois de calcular (mantém o motor independente de I/O). */
export function comCambio(
  resultado: ResultadoPrecificacao,
  usdBrl: number,
  eurBrl: number,
): ResultadoPrecificacao {
  return {
    ...resultado,
    precoEmDolar: usdBrl > 0 ? arredondar(resultado.precoSugerido / usdBrl, 2) : 0,
    precoEmEuro: eurBrl > 0 ? arredondar(resultado.precoSugerido / eurBrl, 2) : 0,
  };
}

export const EPOCAS: FaixaSazonal[] = [
  {
    id: "verao",
    nome: "Verão · Jan-Fev",
    emoji: "☀️",
    liquidação: 1.6,
    normal: 2.2,
    acimaMedia: 2.7,
    premium: 3.2,
    estrategia: "Liquidação de verão para girar estoque parado; normal pressionado pela concorrência.",
  },
  {
    id: "outono",
    nome: "Outono · Mar-Mai",
    emoji: "🍂",
    liquidação: 1.9,
    normal: 2.5,
    acimaMedia: 3.2,
    premium: 3.8,
    estrategia: "Transição + Dia das Mães: demanda moderada, espaço para vender no preço cheio.",
  },
  {
    id: "inverno",
    nome: "Inverno · Jun-Ago",
    emoji: "❄️",
    liquidação: 1.9,
    normal: 2.6,
    acimaMedia: 3.3,
    premium: 4.0,
    estrategia: "Alta temporada: peças mais caras e maior margem em lançamentos de coleção.",
  },
  {
    id: "primavera",
    nome: "Primavera · Set-Out",
    emoji: "🌸",
    liquidação: 1.8,
    normal: 2.5,
    acimaMedia: 3.1,
    premium: 3.6,
    estrategia: "Renovação + Dia das Crianças: preço normal em novidades, promoção moderada.",
  },
  {
    id: "blackfriday",
    nome: "Black Friday · Nov",
    emoji: "🏷️",
    liquidação: 1.5,
    normal: 2.3,
    acimaMedia: 2.8,
    premium: 3.3,
    estrategia: "Desconto agressivo e menor markup do ano, com foco em volume.",
  },
  {
    id: "natal",
    nome: "Natal · Dez",
    emoji: "🎄",
    liquidação: 2.0,
    normal: 2.7,
    acimaMedia: 3.5,
    premium: 4.5,
    estrategia: "Maior volume do ano: margem máxima em peças exclusivas e kits de presente.",
  },
];

/** Base usada nos cenários sazonais: custo unitário do lote, sem frete subsidiado. */
function baseParaCenarios(params: Parametros): number {
  const quantidade = Math.max(1, Math.round(num(params.quantidade)) || 1);
  const total = (params.itens ?? []).reduce((acc, item) => {
    const valor = num(item.valor);
    return acc + (item.tipo === "lote" ? valor : valor * quantidade);
  }, 0);
  return total / quantidade;
}

function gerarCenarios(
  custoBase: number,
  pctVariavel: number,
  custoComFrete: number,
): CenarioSazonal[] {
  const faixas: Array<{ key: keyof Pick<FaixaSazonal, "liquidação" | "normal" | "acimaMedia" | "premium">; label: CenarioSazonal["faixa"] }> = [
    { key: "liquidação", label: "Liquidação" },
    { key: "normal", label: "Normal" },
    { key: "acimaMedia", label: "Acima da média" },
    { key: "premium", label: "Premium" },
  ];

  return EPOCAS.flatMap((epoca) =>
    faixas.map(({ key, label }) => {
      const markup = epoca[key];
      const preco = arredondar(custoComFrete * markup, 2);
      const { lucro, margemPct } = margemNoPreco(preco, custoComFrete, pctVariavel);
      return {
        id: `${epoca.id}-${String(key)}`,
        epoca: epoca.nome,
        emoji: epoca.emoji,
        faixa: label,
        markup,
        preco,
        lucroUnitario: arredondar(lucro, 2),
        margemPct: arredondar(margemPct, 2),
      };
    }),
  );
}

function compararComMercado(
  precoSugerido: number,
  precoMedio: number,
  margemRealPct: number,
): ComparacaoMercado {
  const faixaMin = arredondar(precoMedio * 0.85, 2);
  const faixaMax = arredondar(precoMedio * 1.15, 2);
  if (precoMedio <= 0) {
    return {
      precoMedio: 0,
      precoSugerido,
      diferencaPct: 0,
      posicao: "na_media",
      faixaMin: 0,
      faixaMax: 0,
      observacao: "Informe o preço médio praticado no mercado para comparar a sua posição.",
    };
  }
  const diferencaPct = arredondar(((precoSugerido - precoMedio) / precoMedio) * 100, 1);
  let posicao: ComparacaoMercado["posicao"] = "na_media";
  if (diferencaPct > 8) posicao = "acima";
  else if (diferencaPct < -8) posicao = "abaixo";

  let observacao: string;
  if (posicao === "acima") {
    observacao =
      margemRealPct <= 0
        ? "Acima da média e sem margem: o mercado não sustenta esse custo, revise a estrutura de custos."
        : "Você está acima da média. Sustente isso com marca, acabamento e atendimento — ou aproxime o preço.";
  } else if (posicao === "abaixo") {
    observacao =
      "Abaixo da média: há espaço para subir o preço e capturar margem sem sair do mercado.";
  } else {
    observacao = "Faixa competitiva: preço alinhado ao mercado com boa chance de conversão.";
  }

  return { precoMedio, precoSugerido, diferencaPct, posicao, faixaMin, faixaMax, observacao };
}

interface AlertasInput {
  totalPct: number;
  margemRealPct: number;
  margemAlvoPct: number;
  descontoMaximoPct: number;
  comparacao: ComparacaoMercado;
  lucroUnitario: number;
  precoSugerido: number;
}

function gerarAlertas(input: AlertasInput): string[] {
  const alertas: string[] = [];
  if (input.totalPct >= 45) {
    alertas.push(
      `As taxas variáveis consomem ${input.totalPct.toFixed(1)}% do preço. Acima de 45% o negócio fica dependente de volume.`,
    );
  }
  if (input.lucroUnitario <= 0) {
    alertas.push("Com esse custo e essas taxas não há lucro neste preço. Revise custos ou canal de venda.");
  } else if (input.margemRealPct < 15) {
    alertas.push(
      `Margem de ${input.margemRealPct.toFixed(1)}% é apertada. O recomendado para confecção é 25% a 40%.`,
    );
  }
  if (input.margemRealPct > 60) {
    alertas.push("Margem acima de 60%: confirme se o preço é aceito pelo público-alvo antes de publicar.");
  }
  if (input.descontoMaximoPct < 5 && input.descontoMaximoPct >= 0) {
    alertas.push("Quase sem folga para desconto: qualquer promoção precisa vir de redução de custo.");
  }
  if (input.comparacao.posicao === "acima" && input.comparacao.diferencaPct > 25) {
    alertas.push("Preço mais de 25% acima do mercado: risco alto de baixa conversão.");
  }
  return alertas;
}

/**
 * Preço necessário em cada canal para manter a mesma margem-alvo.
 * O imposto sobre a venda é o mesmo em qualquer canal e entra na conta.
 */
export function precoPorCanal(
  custoBase: number,
  margemAlvoPct: number,
  canais: Array<{ id: string; nome: string; comissaoPct: number; cartaoPct: number; freteGratisUnit: number }>,
  impostoPct = 0,
): Array<{
  id: string;
  nome: string;
  taxasCanalPct: number;
  impostoPct: number;
  pctVariavel: number;
  preco: number;
}> {
  const imposto = Math.max(0, num(impostoPct));
  return canais.map((canal) => {
    const taxasCanal = Math.max(0, num(canal.comissaoPct)) + Math.max(0, num(canal.cartaoPct));
    const pctVariavel = (taxasCanal + imposto) / 100;
    const preco = precoParaMargem(custoBase + canal.freteGratisUnit, pctVariavel, margemAlvoPct / 100);
    return {
      id: canal.id,
      nome: canal.nome,
      taxasCanalPct: arredondar(taxasCanal, 2),
      impostoPct: arredondar(imposto, 2),
      pctVariavel: arredondar(taxasCanal + imposto, 2),
      preco: Number.isFinite(preco) ? arredondar(preco, 2) : 0,
    };
  });
}
