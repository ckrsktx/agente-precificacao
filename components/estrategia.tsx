"use client";

import { SlidersHorizontal } from "lucide-react";
import type { Parametros } from "@/lib/pricing";
import { custoUnitarioItens } from "@/lib/pricing";
import { GUIA_MARKUP } from "@/lib/presets";
import { formatBRL, formatNumero } from "@/lib/format";
import { Badge, Card, CardHeader, NumberField, Slider } from "./ui";
import { cn } from "@/lib/utils";

interface Props {
  params: Parametros;
  onMudar: (parcial: Partial<Parametros>) => void;
}

export function EstrategiaEditor({ params, onMudar }: Props) {
  const custoUnitario =
    custoUnitarioItens(params.itens, params.quantidade).reduce((acc, l) => acc + l.valorUnitario, 0) +
    Math.max(0, params.freteGratisUnit);
  const precoMarkup = custoUnitario * params.markupAlvo;

  const faixaAtual = GUIA_MARKUP.find((faixa) => {
    const [min, max] = faixa.faixa
      .replace(/x/g, "")
      .split(" a ")
      .map((v) => Number.parseFloat(v.replace(",", ".")));
    return params.markupAlvo >= min && params.markupAlvo <= max;
  });

  return (
    <Card className="print-plain">
      <CardHeader
        icon={<SlidersHorizontal className="size-4" />}
        title="Estratégia de preço"
        subtitle="Margem desejada e posicionamento no mercado"
        right={
          faixaAtual ? (
            <Badge tone="info" className="hidden sm:inline-flex">
              {faixaAtual.titulo}
            </Badge>
          ) : null
        }
      />
      <div className="space-y-4 p-4">
        <Slider
          label="Margem de lucro desejada"
          value={params.margemAlvoPct}
          onChange={(margemAlvoPct) => onMudar({ margemAlvoPct })}
          min={0}
          max={70}
          step={1}
          hint="sobre o preço de venda"
        />

        <div>
          <Slider
            label="Markup de referência"
            value={params.markupAlvo}
            onChange={(markupAlvo) => onMudar({ markupAlvo })}
            min={1.2}
            max={5}
            step={0.1}
            suffix="x"
            hint="método tradicional da confecção"
          />
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {GUIA_MARKUP.map((faixa) => (
              <button
                key={faixa.faixa}
                type="button"
                onClick={() =>
                  onMudar({
                    markupAlvo: Number.parseFloat(
                      faixa.faixa.split(" a ")[0].replace(/[^\d,.]/g, "").replace(",", "."),
                    ),
                  })
                }
                className={cn(
                  "rounded-lg border px-1.5 py-1 text-[10px] leading-tight transition-colors",
                  faixaAtual?.faixa === faixa.faixa
                    ? "border-emerald-400/40 bg-emerald-400/12 text-emerald-200"
                    : "border-white/8 text-slate-500 hover:text-slate-300",
                )}
              >
                {faixa.faixa}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <NumberField
            label="Preço médio do mercado"
            value={params.precoMedioMercado}
            onChange={(precoMedioMercado) => onMudar({ precoMedioMercado })}
            prefix="R$"
            step={1}
            hint="peça equivalente"
          />
          <NumberField
            label="Giro do estoque"
            value={params.diasEstoque}
            onChange={(diasEstoque) => onMudar({ diasEstoque })}
            suffix="dias"
            step={5}
            hint="tempo médio parado"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <NumberField
            label="Selic ao ano"
            value={params.selicAnualPct}
            onChange={(selicAnualPct) => onMudar({ selicAnualPct })}
            suffix="%"
            step={0.25}
            hint="custo do capital"
          />
          <NumberField
            label="IPCA 12 meses"
            value={params.ipca12mPct}
            onChange={(ipca12mPct) => onMudar({ ipca12mPct })}
            suffix="%"
            step={0.1}
            hint="correção do preço"
          />
        </div>

        <p className="rounded-lg border border-white/8 bg-white/[0.02] p-2.5 text-[11px] leading-snug text-slate-400">
          Markup de <span className="num font-semibold text-slate-200">{formatNumero(params.markupAlvo, 1)}x</span>{" "}
          significa vender por {formatNumero(params.markupAlvo, 1)}× o custo. Com o custo por peça atual o preço de
          markup seria{" "}
          <span className="num font-semibold text-slate-200">{formatBRL(precoMarkup)}</span>, antes das taxas
          do canal.
        </p>
      </div>
    </Card>
  );
}
