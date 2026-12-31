"use client";

import { CreditCard, Info, Store } from "lucide-react";
import type { Parametros } from "@/lib/pricing";
import { CANAIS, IMPOSTOS } from "@/lib/presets";
import { formatPct, formatBRL } from "@/lib/format";
import { Badge, Card, CardHeader, NumberField, Slider } from "./ui";
import { cn } from "@/lib/utils";

interface Props {
  params: Parametros;
  canalAtivo: string;
  onMudar: (parcial: Partial<Parametros>) => void;
  onCanal: (id: string) => void;
}

export function CanalEditor({ params, canalAtivo, onMudar, onCanal }: Props) {
  const canal = CANAIS.find((c) => c.id === canalAtivo);
  const totalPct =
    params.comissaoPct + params.cartaoPct + params.impostoPct + params.outrosPct;

  return (
    <Card className="print-plain">
      <CardHeader
        icon={<Store className="size-4" />}
        title="Canal de venda e impostos"
        subtitle="Cada canal cobra um pedaço do seu preço"
        right={
          <Badge tone={totalPct > 40 ? "danger" : totalPct > 25 ? "warning" : "success"} className="num">
            {formatPct(totalPct)} em taxas
          </Badge>
        }
      />
      <div className="space-y-4 p-4">
        <div>
          <p className="mb-2 text-xs font-medium text-slate-300">Onde você vende</p>
          <div className="flex flex-wrap gap-1.5">
            {CANAIS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onCanal(item.id)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all",
                  canalAtivo === item.id
                    ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-200"
                    : "border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/25 hover:text-slate-200",
                )}
              >
                {item.nome}
              </button>
            ))}
          </div>
          {canal ? (
            <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-snug text-slate-500">
              <Info className="mt-0.5 size-3 shrink-0" />
              {canal.dica}
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <NumberField
            label="Comissão do canal"
            value={params.comissaoPct}
            onChange={(comissaoPct) => onMudar({ comissaoPct })}
            suffix="%"
            step={0.5}
            max={60}
          />
          <NumberField
            label="Taxa de cartão/gateway"
            value={params.cartaoPct}
            onChange={(cartaoPct) => onMudar({ cartaoPct })}
            suffix="%"
            step={0.1}
            max={30}
          />
        </div>

        <div>
          <p className="mb-1.5 text-xs font-medium text-slate-300">Imposto sobre a venda</p>
          <div className="flex flex-wrap gap-1.5">
            {IMPOSTOS.map((imposto) => (
              <button
                key={imposto.id}
                type="button"
                onClick={() => onMudar({ impostoPct: imposto.pct })}
                title={imposto.detalhe}
                className={cn(
                  "rounded-lg border px-2 py-1 text-[11px] transition-all",
                  Math.abs(params.impostoPct - imposto.pct) < 0.001
                    ? "border-emerald-400/40 bg-emerald-400/12 text-emerald-200"
                    : "border-white/10 bg-white/[0.02] text-slate-400 hover:text-slate-200",
                )}
              >
                {imposto.nome}
                <span className="num ml-1 text-slate-500">{formatPct(imposto.pct, imposto.pct % 1 === 0 ? 0 : 1)}</span>
              </button>
            ))}
          </div>
        </div>

        <Slider
          label="Outras taxas variáveis"
          value={params.outrosPct}
          onChange={(outrosPct) => onMudar({ outrosPct })}
          min={0}
          max={20}
          step={0.5}
          hint="antifraude, afiliado, cupom"
        />

        <div className="grid grid-cols-2 gap-3">
          <NumberField
            label="Frete grátis por peça"
            value={params.freteGratisUnit}
            onChange={(freteGratisUnit) => onMudar({ freteGratisUnit })}
            prefix="R$"
            step={1}
            hint="você paga"
          />
          <NumberField
            label="Custos fixos mensais"
            value={params.custosFixosMensais}
            onChange={(custosFixosMensais) => onMudar({ custosFixosMensais })}
            prefix="R$"
            step={50}
            hint="aluguel, energia, pró-labore"
          />
        </div>

        <p className="flex items-start gap-1.5 rounded-lg border border-white/8 bg-white/[0.02] p-2.5 text-[11px] leading-snug text-slate-400">
          <CreditCard className="mt-0.5 size-3.5 shrink-0 text-sky-300" />
          Somando {formatPct(totalPct)} de taxas + {formatBRL(params.freteGratisUnit)} de frete por peça, o
          preço precisa cobrir tudo isso antes de gerar lucro.
        </p>
      </div>
    </Card>
  );
}
