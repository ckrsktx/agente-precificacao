"use client";

import {
  AlertTriangle,
  BadgeCheck,
  Coins,
  PiggyBank,
  Receipt,
  Target,
  TrendingUp,
  Wallet,
} from "lucide-react";
import type { ResultadoPrecificacao } from "@/lib/pricing";
import { formatBRL, formatNumero, formatPct } from "@/lib/format";
import { Badge, Card, Stat } from "./ui";
import { cn } from "@/lib/utils";

export function ResultadoDestaque({ resultado }: { resultado: ResultadoPrecificacao }) {
  const margemBoa = resultado.margemRealPct >= 25;
  return (
    <Card className="animate-rise overflow-hidden border-emerald-400/20 bg-gradient-to-br from-emerald-500/[0.14] via-white/[0.03] to-sky-500/[0.08] print-plain">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-emerald-200/80">
            <Target className="size-3.5" /> Preço sugerido
          </p>
          <p className="num mt-1 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {formatBRL(resultado.precoSugerido)}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <Badge tone={margemBoa ? "success" : resultado.margemRealPct >= 15 ? "warning" : "danger"}>
              margem {formatPct(resultado.margemRealPct)}
            </Badge>
            <Badge tone="info">markup {formatNumero(resultado.markupEfetivo, 2)}x</Badge>
            <Badge tone="neutral">gôndola {formatBRL(resultado.precoGondola)}</Badge>
          </div>
        </div>
        <div className="grid shrink-0 grid-cols-2 gap-2 sm:gap-3">
          <MiniValor rotulo="Lucro / peça" valor={formatBRL(resultado.lucroUnitario)} tone="success" />
          <MiniValor
            rotulo="Taxas por peça"
            valor={formatBRL(resultado.precoSugerido * (resultado.taxas.totalPct / 100))}
            tone="warning"
          />
          <MiniValor rotulo="Custo / peça" valor={formatBRL(resultado.custoBaseComFrete)} tone="neutral" />
          <MiniValor rotulo="Custo do lote" valor={formatBRL(resultado.custoTotalLote)} tone="neutral" />
        </div>
      </div>
    </Card>
  );
}

function MiniValor({
  rotulo,
  valor,
  tone,
}: {
  rotulo: string;
  valor: string;
  tone: "success" | "warning" | "neutral";
}) {
  const cores = {
    success: "text-emerald-300",
    warning: "text-amber-300",
    neutral: "text-slate-200",
  } as const;
  return (
    <div className="rounded-xl border border-white/10 bg-black/20 px-3 py-2">
      <p className="text-[10px] uppercase tracking-wide text-slate-500">{rotulo}</p>
      <p className={cn("num text-sm font-semibold", cores[tone])}>{valor}</p>
    </div>
  );
}

/* --------------------------------------------------------------- Donut */

export function ComposicaoPreco({ resultado }: { resultado: ResultadoPrecificacao }) {
  const taxas = resultado.precoSugerido * (resultado.taxas.totalPct / 100);
  const custo = resultado.custoBaseComFrete;
  const lucro = Math.max(0, resultado.precoSugerido - taxas - custo);
  const total = Math.max(0.01, custo + taxas + lucro);

  const partes = [
    { id: "custo", nome: "Custo do produto", valor: custo, cor: "#64748b" },
    { id: "taxas", nome: "Taxas e impostos", valor: taxas, cor: "#f59e0b" },
    { id: "lucro", nome: "Lucro", valor: lucro, cor: "#34d399" },
  ].filter((parte) => parte.valor > 0);

  const raio = 42;
  const circunferencia = 2 * Math.PI * raio;
  let acumulado = 0;

  return (
    <Card className="print-plain">
      <div className="flex items-center gap-2 border-b border-white/8 px-5 py-4">
        <span className="grid size-8 place-items-center rounded-lg bg-sky-400/10 text-sky-300 ring-1 ring-sky-400/20">
          <Receipt className="size-4" />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-white">Para onde vai cada real</h2>
          <p className="text-xs text-slate-400">Composição do preço de {formatBRL(resultado.precoSugerido)}</p>
        </div>
      </div>
      <div className="flex flex-col items-center gap-4 p-5 sm:flex-row">
        <div className="relative shrink-0">
          <svg viewBox="0 0 100 100" className="size-36 -rotate-90">
            <circle cx="50" cy="50" r={raio} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="12" />
            {partes.map((parte) => {
              const fracao = parte.valor / total;
              const dash = fracao * circunferencia;
              const elemento = (
                <circle
                  key={parte.id}
                  cx="50"
                  cy="50"
                  r={raio}
                  fill="none"
                  stroke={parte.cor}
                  strokeWidth="12"
                  strokeLinecap="butt"
                  strokeDasharray={`${dash} ${circunferencia - dash}`}
                  strokeDashoffset={-acumulado}
                />
              );
              acumulado += dash;
              return elemento;
            })}
          </svg>
          <div className="absolute inset-0 grid place-items-center">
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-wide text-slate-500">Margem</p>
              <p className="num text-lg font-bold text-white">{formatPct(resultado.margemRealPct, 0)}</p>
            </div>
          </div>
        </div>
        <ul className="w-full space-y-2">
          {partes.map((parte) => (
            <li key={parte.id} className="flex items-center gap-2 text-xs">
              <span className="size-2.5 rounded-sm" style={{ background: parte.cor }} />
              <span className="flex-1 text-slate-400">{parte.nome}</span>
              <span className="num font-medium text-slate-200">{formatBRL(parte.valor)}</span>
              <span className="num w-12 text-right text-slate-500">
                {formatPct((parte.valor / total) * 100, 0)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------- Métricas */

export function Metricas({ resultado }: { resultado: ResultadoPrecificacao }) {
  return (
    <Card className="print-plain">
      <div className="flex items-center gap-2 border-b border-white/8 px-5 py-4">
        <span className="grid size-8 place-items-center rounded-lg bg-violet-400/10 text-violet-300 ring-1 ring-violet-400/20">
          <TrendingUp className="size-4" />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-white">Indicadores do negócio</h2>
          <p className="text-xs text-slate-400">O que o lote devolve depois de todos os custos</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-3">
        <Stat
          label="Receita do lote"
          value={formatBRL(resultado.receitaLote)}
          hint={`${formatBRL(resultado.precoSugerido)} × peças`}
          tone="info"
        />
        <Stat
          label="Lucro do lote"
          value={formatBRL(resultado.lucroLote)}
          hint="depois de custos e taxas"
          tone="success"
        />
        <Stat
          label="Ponto de equilíbrio"
          value={resultado.pontosEquilibrio > 0 ? `${resultado.pontosEquilibrio} pç/mês` : "—"}
          hint="para cobrir os custos fixos"
          tone="violet"
        />
        <Stat
          label="Desconto máximo"
          value={formatPct(resultado.descontoMaximoPct)}
          hint={`até ${formatBRL(resultado.descontoMaximoReais)} sem perder lucro`}
          tone={resultado.descontoMaximoPct < 5 ? "danger" : "warning"}
        />
        <Stat
          label="Custo financeiro"
          value={formatBRL(resultado.custoFinanceiroUnit)}
          hint="estoque parado à Selic"
          tone="warning"
        />
        <Stat
          label="Preço corrigido (IPCA)"
          value={formatBRL(resultado.precoCorrigidoIPCA)}
          hint="mesmo poder de compra em 12 meses"
          tone="neutral"
        />
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------- Comparativo */

export function ComparativoMetodos({ resultado }: { resultado: ResultadoPrecificacao }) {
  const diferenca = resultado.precoMargem - resultado.precoMarkup;
  return (
    <Card className="print-plain">
      <div className="flex items-center gap-2 border-b border-white/8 px-5 py-4">
        <span className="grid size-8 place-items-center rounded-lg bg-amber-400/10 text-amber-300 ring-1 ring-amber-400/20">
          <Wallet className="size-4" />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-white">Markup × margem</h2>
          <p className="text-xs text-slate-400">Por que os dois métodos dão preços diferentes</p>
        </div>
      </div>
      <div className="grid gap-2 p-4 sm:grid-cols-2">
        <div className="rounded-xl border border-white/8 bg-black/20 p-3">
          <p className="text-[11px] uppercase tracking-wide text-slate-500">Preço por markup</p>
          <p className="num mt-1 text-xl font-semibold text-white">{formatBRL(resultado.precoMarkup)}</p>
          <p className="mt-1 text-[11px] leading-snug text-slate-500">
            Custo × multiplicador. Não considera comissão, cartão nem imposto — o lucro real fica menor do
            que aparenta.
          </p>
        </div>
        <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-3">
          <p className="text-[11px] uppercase tracking-wide text-emerald-200/70">Preço por margem alvo</p>
          <p className="num mt-1 text-xl font-semibold text-emerald-300">{formatBRL(resultado.precoMargem)}</p>
          <p className="mt-1 text-[11px] leading-snug text-slate-400">
            Custo ÷ (1 − taxas − margem). Já embute todas as taxas, então a margem é a que você realmente
            recebe.
          </p>
        </div>
      </div>
      <p className="border-t border-white/8 px-4 py-3 text-[11px] leading-snug text-slate-400">
        Diferença de{" "}
        <span className={cn("num font-semibold", diferenca >= 0 ? "text-emerald-300" : "text-rose-300")}>
          {formatBRL(diferenca)}
        </span>{" "}
        por peça. Em um lote, isso é dinheiro que sai (ou fica) no seu bolso.
      </p>
    </Card>
  );
}

/* ---------------------------------------------------------------- Alertas */

export function Alertas({ alertas }: { alertas: string[] }) {
  if (!alertas.length) {
    return (
      <Card className="flex items-center gap-3 border-emerald-400/20 bg-emerald-400/[0.05] p-4 print-plain">
        <BadgeCheck className="size-5 shrink-0 text-emerald-300" />
        <p className="text-xs leading-snug text-emerald-100/80">
          Estrutura saudável: custos cobertos, taxas dentro do aceitável e margem acima de 25%.
        </p>
      </Card>
    );
  }
  return (
    <Card className="border-amber-400/20 bg-amber-400/[0.04] p-4 print-plain">
      <div className="mb-2 flex items-center gap-2">
        <AlertTriangle className="size-4 text-amber-300" />
        <h3 className="text-xs font-semibold uppercase tracking-wide text-amber-200">
          Pontos de atenção
        </h3>
      </div>
      <ul className="space-y-1.5">
        {alertas.map((alerta) => (
          <li key={alerta} className="flex gap-2 text-[11px] leading-snug text-amber-100/70">
            <span className="mt-1 size-1 shrink-0 rounded-full bg-amber-300/70" />
            {alerta}
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* ------------------------------------------------------------ Moeda */

export function PrecoEmMoeda({
  resultado,
  usdBrl,
  eurBrl,
}: {
  resultado: ResultadoPrecificacao;
  usdBrl: number;
  eurBrl: number;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <Stat
        label="Preço em dólar"
        value={`US$ ${resultado.precoEmDolar.toFixed(2).replace(".", ",")}`}
        hint={`câmbio ${usdBrl.toFixed(2).replace(".", ",")}`}
        tone="info"
      />
      <Stat
        label="Preço em euro"
        value={`€ ${resultado.precoEmEuro.toFixed(2).replace(".", ",")}`}
        hint={`câmbio ${eurBrl.toFixed(2).replace(".", ",")}`}
        tone="violet"
      />
    </div>
  );
}

export function IconeMoeda() {
  return <Coins className="size-4" />;
}

export function IconeEconomia() {
  return <PiggyBank className="size-4" />;
}
