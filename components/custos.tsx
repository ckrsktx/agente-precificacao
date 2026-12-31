"use client";

import { Plus, Sparkles, Trash2, Layers } from "lucide-react";
import type { ItemCusto, Parametros } from "@/lib/pricing";
import { custoUnitarioItens } from "@/lib/pricing";
import { formatBRL } from "@/lib/format";
import { ITENS_SUGERIDOS } from "@/lib/presets";
import { Badge, Button, Card, CardHeader, MoneyInput, NumberField, Segmented } from "./ui";

interface Props {
  params: Parametros;
  onMudar: (parcial: Partial<Parametros>) => void;
}

export function CustosEditor({ params, onMudar }: Props) {
  const linhas = custoUnitarioItens(params.itens, params.quantidade);
  const totalLote = linhas.reduce((acc, l) => acc + l.valorTotal, 0);
  const custoUnit = totalLote / Math.max(1, params.quantidade);

  const alterarItem = (id: string, parcial: Partial<ItemCusto>) => {
    onMudar({
      itens: params.itens.map((item) => (item.id === id ? { ...item, ...parcial } : item)),
    });
  };

  const removerItem = (id: string) => {
    onMudar({ itens: params.itens.filter((item) => item.id !== id) });
  };

  const adicionarItem = (modelo?: { nome: string; tipo: ItemCusto["tipo"]; valor: number }) => {
    const id = `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    onMudar({
      itens: [
        ...params.itens,
        {
          id,
          nome: modelo?.nome ?? "Novo custo",
          valor: modelo?.valor ?? 0,
          tipo: modelo?.tipo ?? "lote",
        },
      ],
    });
  };

  const sugestoes = ITENS_SUGERIDOS.filter(
    (sugestao) => !params.itens.some((item) => item.nome === sugestao.nome),
  ).slice(0, 4);

  return (
    <Card className="print-plain">
      <CardHeader
        icon={<Layers className="size-4" />}
        title="Custos do lote"
        subtitle="Quanto você gasta para produzir o lote inteiro"
        right={
          <Badge tone="neutral" className="num">
            {params.itens.length} itens
          </Badge>
        }
      />
      <div className="space-y-4 p-4">
        <NumberField
          label="Peças no lote"
          value={params.quantidade}
          onChange={(quantidade) => onMudar({ quantidade: Math.max(1, Math.round(quantidade)) })}
          min={1}
          step={1}
          suffix="un."
          hint="divide todos os custos"
        />

        <div className="space-y-2">
          {params.itens.map((item) => {
            const linha = linhas.find((l) => l.id === item.id);
            return (
              <div
                key={item.id}
                className="rounded-xl border border-white/8 bg-black/20 p-2.5 transition-colors hover:border-white/15"
              >
                <div className="flex items-center gap-2">
                  <input
                    className="min-w-0 flex-1 bg-transparent text-sm font-medium text-white outline-none placeholder:text-slate-600"
                    value={item.nome}
                    placeholder="Nome do custo"
                    onChange={(evento) => alterarItem(item.id, { nome: evento.target.value })}
                    aria-label="Nome do custo"
                  />
                  <button
                    type="button"
                    onClick={() => removerItem(item.id)}
                    className="grid size-7 place-items-center rounded-md text-slate-500 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
                    aria-label={`Remover ${item.nome}`}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <MoneyInput
                    className="min-w-0 flex-1"
                    value={item.valor}
                    onChange={(valor) => alterarItem(item.id, { valor })}
                    ariaLabel={`Valor de ${item.nome}`}
                  />
                  <Segmented
                    value={item.tipo}
                    onChange={(tipo) => alterarItem(item.id, { tipo })}
                    options={[
                      { value: "lote", label: "Lote" },
                      { value: "unidade", label: "Un." },
                    ]}
                  />
                  <span className="num hidden w-20 text-right text-[11px] text-slate-500 sm:block">
                    {formatBRL(linha?.valorUnitario ?? 0)}/pç
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" size="sm" onClick={() => adicionarItem()}>
            <Plus className="size-3.5" /> Novo custo
          </Button>
          {sugestoes.map((sugestao) => (
            <button
              key={sugestao.nome}
              type="button"
              onClick={() => adicionarItem(sugestao)}
              className="inline-flex items-center gap-1 rounded-full border border-dashed border-white/15 px-2.5 py-1 text-[11px] text-slate-400 transition-colors hover:border-emerald-400/40 hover:text-emerald-200"
            >
              <Sparkles className="size-3" />
              {sugestao.nome.split(" (")[0]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.06] p-3">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-emerald-200/70">Custo do lote</p>
            <p className="num text-base font-semibold text-white">{formatBRL(totalLote)}</p>
          </div>
          <div className="text-right">
            <p className="text-[11px] uppercase tracking-wide text-emerald-200/70">Custo por peça</p>
            <p className="num text-base font-semibold text-emerald-300">{formatBRL(custoUnit)}</p>
          </div>
        </div>
      </div>
    </Card>
  );
}
