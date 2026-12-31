"use client";

import { ArrowRight, BarChart3, Check, Crosshair } from "lucide-react";
import type { Parametros, ResultadoPrecificacao } from "@/lib/pricing";
import { precoPorCanal } from "@/lib/pricing";
import { CANAIS } from "@/lib/presets";
import { formatBRL, formatPct } from "@/lib/format";
import { Badge, Card, CardHeader } from "./ui";
import { cn } from "@/lib/utils";

export function CanaisComparativo({
  params,
  resultado,
  canalAtivo,
  onCanal,
}: {
  params: Parametros;
  resultado: ResultadoPrecificacao;
  canalAtivo: string;
  onCanal: (id: string) => void;
}) {
  const precos = precoPorCanal(resultado.custoUnitario, params.margemAlvoPct, CANAIS, params.impostoPct);
  const menor = Math.min(...precos.map((p) => p.preco || Infinity));

  return (
    <Card className="print-plain">
      <CardHeader
        icon={<BarChart3 className="size-4" />}
        title="Preço necessário por canal"
        subtitle={`Para manter ${formatPct(params.margemAlvoPct, 0)} de margem em cada canal`}
        right={<Badge tone="neutral">{CANAIS.length} canais</Badge>}
      />
      <ul className="divide-y divide-white/5">
        {precos.map((canal) => {
          const config = CANAIS.find((c) => c.id === canal.id);
          const ativo = canalAtivo === canal.id;
          return (
            <li key={canal.id}>
              <button
                type="button"
                onClick={() => onCanal(canal.id)}
                className={cn(
                  "flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-white/[0.04]",
                  ativo && "bg-emerald-400/[0.06]",
                )}
              >
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 truncate text-xs font-medium text-slate-200">
                    {canal.nome}
                    {ativo ? <Check className="size-3 text-emerald-400" /> : null}
                    {canal.preco === menor && canal.preco > 0 ? (
                      <span className="rounded bg-sky-400/10 px-1 text-[10px] text-sky-300">mais barato</span>
                    ) : null}
                  </p>
                  <p className="num text-[10px] text-slate-500">
                    {formatPct(canal.taxasCanalPct)} canal + {formatPct(canal.impostoPct)} imposto
                    {config && config.freteGratisUnit > 0
                      ? ` + ${formatBRL(config.freteGratisUnit)} frete`
                      : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="num text-sm font-semibold text-white">
                    {canal.preco > 0 ? formatBRL(canal.preco) : "inviável"}
                  </p>
                  <p className="num text-[10px] text-slate-500">
                    {resultado.precoSugerido > 0 && canal.preco > 0
                      ? `${canal.preco >= resultado.precoSugerido ? "+" : ""}${formatPct(
                          ((canal.preco - resultado.precoSugerido) / resultado.precoSugerido) * 100,
                          0,
                        )}`
                      : ""}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export function MercadoPanel({
  resultado,
  onPrecoMedio,
}: {
  resultado: ResultadoPrecificacao;
  onPrecoMedio: (valor: number) => void;
}) {
  const { comparacao } = resultado;
  const temMercado = comparacao.precoMedio > 0;

  const escalaMin = temMercado
    ? Math.min(comparacao.faixaMin, resultado.precoSugerido) * 0.85
    : 0;
  const escalaMax = temMercado
    ? Math.max(comparacao.faixaMax, resultado.precoSugerido) * 1.15
    : 1;
  const posicao = (valor: number) =>
    Math.max(0, Math.min(100, ((valor - escalaMin) / (escalaMax - escalaMin || 1)) * 100));

  const tone =
    comparacao.posicao === "acima" ? "warning" : comparacao.posicao === "abaixo" ? "info" : "success";

  return (
    <Card className="print-plain">
      <CardHeader
        icon={<Crosshair className="size-4" />}
        title="Posição no mercado"
        subtitle="Seu preço comparado ao preço médio da peça equivalente"
        right={
          <Badge tone={tone}>
            {comparacao.posicao === "acima"
              ? "acima da média"
              : comparacao.posicao === "abaixo"
                ? "abaixo da média"
                : "na média"}
          </Badge>
        }
      />
      <div className="space-y-4 p-4">
        {temMercado ? (
          <>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border border-white/8 bg-black/20 p-2">
                <p className="text-[10px] uppercase tracking-wide text-slate-500">Seu preço</p>
                <p className="num text-sm font-semibold text-white">{formatBRL(resultado.precoSugerido)}</p>
              </div>
              <div className="rounded-lg border border-white/8 bg-black/20 p-2">
                <p className="text-[10px] uppercase tracking-wide text-slate-500">Mercado médio</p>
                <p className="num text-sm font-semibold text-slate-200">{formatBRL(comparacao.precoMedio)}</p>
              </div>
              <div className="rounded-lg border border-white/8 bg-black/20 p-2">
                <p className="text-[10px] uppercase tracking-wide text-slate-500">Diferença</p>
                <p
                  className={cn(
                    "num text-sm font-semibold",
                    comparacao.diferencaPct >= 0 ? "text-emerald-300" : "text-sky-300",
                  )}
                >
                  {comparacao.diferencaPct >= 0 ? "+" : ""}
                  {formatPct(comparacao.diferencaPct)}
                </p>
              </div>
            </div>

            <div>
              <div className="relative h-10">
                <div className="absolute inset-x-0 top-4 h-2 rounded-full bg-white/8" />
                <div
                  className="absolute top-4 h-2 rounded-full bg-emerald-400/25 ring-1 ring-inset ring-emerald-400/30"
                  style={{
                    left: `${posicao(comparacao.faixaMin)}%`,
                    width: `${Math.max(2, posicao(comparacao.faixaMax) - posicao(comparacao.faixaMin))}%`,
                  }}
                />
                <div
                  className="absolute top-2.5 h-5 w-0.5 bg-slate-400"
                  style={{ left: `${posicao(comparacao.precoMedio)}%` }}
                  title="preço médio do mercado"
                />
                <div
                  className="absolute top-1 -translate-x-1/2 rounded-md bg-emerald-400 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-950"
                  style={{ left: `${posicao(resultado.precoSugerido)}%` }}
                >
                  {formatBRL(resultado.precoSugerido)}
                </div>
              </div>
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>{formatBRL(escalaMin)}</span>
                <span>faixa competitiva ±15%</span>
                <span>{formatBRL(escalaMax)}</span>
              </div>
            </div>

            <p className="rounded-lg border border-white/8 bg-white/[0.02] p-2.5 text-[11px] leading-snug text-slate-400">
              {comparacao.observacao}
            </p>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onPrecoMedio(resultado.precoSugerido)}
                className="inline-flex items-center gap-1 rounded-full border border-white/12 px-2.5 py-1 text-[11px] text-slate-300 transition-colors hover:border-emerald-400/40 hover:text-emerald-200"
              >
                Usar meu preço como média <ArrowRight className="size-3" />
              </button>
              <button
                type="button"
                onClick={() => onPrecoMedio(Number((resultado.precoSugerido * 0.9).toFixed(2)))}
                className="rounded-full border border-white/12 px-2.5 py-1 text-[11px] text-slate-300 transition-colors hover:border-sky-400/40 hover:text-sky-200"
              >
                Simular concorrente 10% mais barato
              </button>
            </div>
          </>
        ) : (
          <p className="text-xs text-slate-400">{comparacao.observacao}</p>
        )}
      </div>
    </Card>
  );
}
