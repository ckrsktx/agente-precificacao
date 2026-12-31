"use client";

import { useState } from "react";
import {
  Check,
  Download,
  FileJson,
  History,
  Link2,
  Printer,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import type { Parametros, ResultadoPrecificacao } from "@/lib/pricing";
import type { Indicadores } from "@/lib/indicadores";
import { formatBRL, formatarDataHora } from "@/lib/format";
import { Badge, Button, Card, CardHeader } from "./ui";

export interface SimulacaoSalva {
  id: string;
  nome: string;
  criadoEm: string;
  precoSugerido: number;
  parametros: Parametros;
}

function baixar(nome: string, conteudo: string, tipo: string) {
  const blob = new Blob([conteudo], { type: tipo });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nome;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function montarRelatorio(
  params: Parametros,
  resultado: ResultadoPrecificacao,
  indicadores: Indicadores,
) {
  return {
    geradoEm: new Date().toISOString(),
    aplicativo: "Precifica · Calculadora de mercado",
    indicadoresEconomicos: {
      selic: indicadores.selic,
      cdi: indicadores.cdi,
      ipca12m: indicadores.ipca12m,
      usdBrl: indicadores.usdBrl,
      eurBrl: indicadores.eurBrl,
      aoVivo: indicadores.aoVivo,
      fontes: indicadores.fontes,
    },
    lote: {
      quantidade: params.quantidade,
      custoTotal: resultado.custoTotalLote,
      custoUnitario: resultado.custoUnitario,
      custos: resultado.linhas.map((linha) => ({
        nome: linha.nome,
        tipo: linha.tipo,
        valorUnitario: linha.valorUnitario,
        valorTotal: linha.valorTotal,
      })),
    },
    canal: {
      comissaoPct: resultado.taxas.comissaoPct,
      cartaoPct: resultado.taxas.cartaoPct,
      impostoPct: resultado.taxas.impostoPct,
      outrosPct: resultado.taxas.outrosPct,
      totalPct: resultado.taxas.totalPct,
      freteGratisUnit: params.freteGratisUnit,
    },
    precificacao: {
      precoSugerido: resultado.precoSugerido,
      precoGondola: resultado.precoGondola,
      precoMarkup: resultado.precoMarkup,
      precoMargem: resultado.precoMargem,
      markupEfetivo: resultado.markupEfetivo,
      lucroUnitario: resultado.lucroUnitario,
      margemRealPct: resultado.margemRealPct,
      receitaLote: resultado.receitaLote,
      lucroLote: resultado.lucroLote,
      pontoEquilibrioPecas: resultado.pontosEquilibrio,
      descontoMaximoPct: resultado.descontoMaximoPct,
      custoFinanceiroUnit: resultado.custoFinanceiroUnit,
      precoCorrigidoIPCA: resultado.precoCorrigidoIPCA,
      precoUsd: resultado.precoEmDolar,
      precoEur: resultado.precoEmEuro,
    },
    cenariosSazonais: resultado.cenarios.map((cenario) => ({
      epoca: cenario.epoca,
      faixa: cenario.faixa,
      markup: cenario.markup,
      preco: cenario.preco,
      margemRealPct: cenario.margemPct,
    })),
    comparacaoMercado: resultado.comparacao,
  };
}

export function RelatorioPanel({
  params,
  resultado,
  indicadores,
  linkCompartilhavel,
  simulacoes,
  onSalvar,
  onRestaurar,
  onRemover,
  onReset,
}: {
  params: Parametros;
  resultado: ResultadoPrecificacao;
  indicadores: Indicadores;
  linkCompartilhavel: string;
  simulacoes: SimulacaoSalva[];
  onSalvar: () => void;
  onRestaurar: (simulacao: SimulacaoSalva) => void;
  onRemover: (id: string) => void;
  onReset: () => void;
}) {
  const [copiado, setCopiado] = useState(false);

  const exportarJson = () => {
    const relatorio = montarRelatorio(params, resultado, indicadores);
    baixar(
      `precificacao-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(relatorio, null, 2),
      "application/json",
    );
  };

  const exportarCsv = () => {
    const linhas = [
      ["Custo", "Tipo", "Valor unitário", "Valor total"],
      ...resultado.linhas.map((linha) => [
        linha.nome,
        linha.tipo,
        linha.valorUnitario.toFixed(2).replace(".", ","),
        linha.valorTotal.toFixed(2).replace(".", ","),
      ]),
      [],
      ["Época", "Faixa", "Markup", "Preço", "Margem %"],
      ...resultado.cenarios.map((cenario) => [
        cenario.epoca,
        cenario.faixa,
        `${cenario.markup}x`,
        cenario.preco.toFixed(2).replace(".", ","),
        cenario.margemPct.toFixed(1).replace(".", ","),
      ]),
    ];
    const csv = linhas.map((linha) => linha.map((celula) => `"${celula ?? ""}"`).join(";")).join("\n");
    baixar(
      `precificacao-${new Date().toISOString().slice(0, 10)}.csv`,
      `\uFEFF${csv}`,
      "text/csv;charset=utf-8",
    );
  };

  const copiarLink = async () => {
    try {
      await navigator.clipboard.writeText(linkCompartilhavel);
    } catch {
      const area = document.createElement("textarea");
      area.value = linkCompartilhavel;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="print-plain">
        <CardHeader
          icon={<Download className="size-4" />}
          title="Relatório"
          subtitle="Exporte, compartilhe ou imprima a simulação"
        />
        <div className="grid grid-cols-2 gap-2 p-4">
          <Button onClick={exportarJson} variant="outline" size="sm">
            <FileJson className="size-3.5" /> JSON
          </Button>
          <Button onClick={exportarCsv} variant="outline" size="sm">
            <Download className="size-3.5" /> CSV / Excel
          </Button>
          <Button onClick={copiarLink} variant="outline" size="sm">
            {copiado ? <Check className="size-3.5 text-emerald-400" /> : <Link2 className="size-3.5" />}
            {copiado ? "Link copiado" : "Copiar link"}
          </Button>
          <Button onClick={() => window.print()} variant="outline" size="sm">
            <Printer className="size-3.5" /> Imprimir / PDF
          </Button>
          <Button onClick={onSalvar} variant="primary" size="sm" className="col-span-2">
            <Save className="size-3.5" /> Salvar simulação neste navegador
          </Button>
        </div>
        <p className="border-t border-white/8 px-4 py-2.5 text-[10px] leading-snug text-slate-500">
          {linkCompartilhavel.length > 60
            ? "O link carrega todos os seus números ao abrir — bom para mandar ao sócio ou ao contador."
            : "Preencha os dados para gerar um link compartilhável."}
        </p>
      </Card>

      <Card className="print-plain no-print">
        <CardHeader
          icon={<History className="size-4" />}
          title="Histórico"
          subtitle="Simulações salvas neste navegador"
          right={<Badge tone="neutral">{simulacoes.length}</Badge>}
        />
        <div className="p-4">
          {simulacoes.length === 0 ? (
            <p className="text-xs leading-snug text-slate-500">
              Nada salvo ainda. Use <span className="text-slate-300">Salvar simulação</span> para comparar
              cenários depois.
            </p>
          ) : (
            <ul className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
              {simulacoes.map((simulacao) => (
                <li
                  key={simulacao.id}
                  className="flex items-center gap-2 rounded-lg border border-white/8 bg-black/20 px-2.5 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-slate-200">{simulacao.nome}</p>
                    <p className="num text-[10px] text-slate-500">
                      {formatBRL(simulacao.precoSugerido)} · {formatarDataHora(simulacao.criadoEm)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRestaurar(simulacao)}
                    className="grid size-7 place-items-center rounded-md text-slate-400 hover:bg-emerald-400/10 hover:text-emerald-300"
                    aria-label="Restaurar simulação"
                  >
                    <RotateCcw className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemover(simulacao.id)}
                    className="grid size-7 place-items-center rounded-md text-slate-500 hover:bg-rose-500/10 hover:text-rose-300"
                    aria-label="Remover simulação"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Button variant="ghost" size="sm" onClick={onReset} className="mt-3 w-full">
            <RotateCcw className="size-3.5" /> Recomeçar com valores padrão
          </Button>
        </div>
      </Card>
    </div>
  );
}

export { montarRelatorio };