"use client";

import { useState } from "react";
import { CalendarRange, ChevronDown } from "lucide-react";
import type { CenarioSazonal, Parametros } from "@/lib/pricing";
import { EPOCAS } from "@/lib/pricing";
import { formatBRL, formatNumero, formatPct } from "@/lib/format";
import { Badge, Card } from "./ui";
import { cn } from "@/lib/utils";

export function CenariosSazonais({
  cenarios,
  params,
}: {
  cenarios: CenarioSazonal[];
  params: Parametros;
}) {
  const [aberto, setAberto] = useState(true);
  const porEpoca = EPOCAS.map((epoca) => ({
    epoca,
    itens: cenarios.filter((cenario) => cenario.epoca === epoca.nome),
  }));

  return (
    <Card className="print-plain">
      <button
        type="button"
        onClick={() => setAberto((valor) => !valor)}
        className="flex w-full items-center gap-2 border-b border-white/8 px-5 py-4 text-left no-print"
        aria-expanded={aberto}
      >
        <span className="grid size-8 place-items-center rounded-lg bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
          <CalendarRange className="size-4" />
        </span>
        <div className="flex-1">
          <h2 className="text-sm font-semibold text-white">Calendário de preços por estação</h2>
          <p className="text-xs text-slate-400">
            Markup tradicional da confecção aplicado ao seu custo, com a margem real de cada faixa
          </p>
        </div>
        <ChevronDown
          className={cn("size-4 text-slate-500 transition-transform", aberto ? "" : "-rotate-90")}
        />
      </button>

      <div className={cn("p-4", aberto ? "block" : "hidden print:block")}>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {porEpoca.map(({ epoca, itens }) => (
            <div key={epoca.id} className="rounded-xl border border-white/8 bg-black/20 p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-200">
                  <span aria-hidden>{epoca.emoji}</span> {epoca.nome}
                </p>
                <Badge tone="neutral">{formatNumero(epoca.normal, 1)}x normal</Badge>
              </div>
              <ul className="space-y-1">
                {itens.map((item) => {
                  const destaque = Math.abs(item.markup - params.markupAlvo) < 0.15;
                  return (
                    <li
                      key={item.id}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-[11px]",
                        destaque ? "bg-emerald-400/10 text-emerald-200 ring-1 ring-emerald-400/20" : "text-slate-400",
                      )}
                    >
                      <span className="flex items-center gap-1">
                        <span className="num w-9 text-slate-500">{formatNumero(item.markup, 1)}x</span>
                        {item.faixa}
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="num font-medium text-slate-200">{formatBRL(item.preco)}</span>
                        <span
                          className={cn(
                            "num w-11 rounded px-1 py-0.5 text-right text-[10px]",
                            item.margemPct >= 25
                              ? "bg-emerald-400/10 text-emerald-300"
                              : item.margemPct >= 10
                                ? "bg-amber-400/10 text-amber-300"
                                : "bg-rose-500/10 text-rose-300",
                          )}
                          title="margem real sobre o preço"
                        >
                          {formatPct(item.margemPct, 0)}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 border-t border-white/5 pt-2 text-[10px] leading-snug text-slate-500">
                {epoca.estrategia}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
