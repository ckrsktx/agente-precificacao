"use client";

import { BookOpen, Calculator, Percent, ShieldCheck } from "lucide-react";
import { GUIA_MARKUP } from "@/lib/presets";
import { Card } from "./ui";

const FORMULAS = [
  {
    titulo: "Custo unitário",
    formula: "custo total do lote ÷ peças",
    texto: "Todo gasto do lote (tecido, costura, estampa, tag, embalagem) dividido pelo número de peças.",
    icon: Calculator,
  },
  {
    titulo: "Preço por markup",
    formula: "custo × markup",
    texto: "Método rápido da confecção. Ignora as taxas de venda — por isso o lucro real costuma ser menor.",
    icon: Percent,
  },
  {
    titulo: "Preço por margem alvo",
    formula: "custo ÷ (1 − taxas% − margem%)",
    texto: "Método seguro: o preço já cobre comissão, cartão e imposto e entrega a margem que você escolheu.",
    icon: ShieldCheck,
  },
  {
    titulo: "Custo financeiro do estoque",
    formula: "custo × Selic × dias ÷ 365",
    texto: "Peça parada é dinheiro emprestado a si mesmo. Esse valor mostra o custo de demorar a vender.",
    icon: BookOpen,
  },
];

export function GuiaRapido() {
  return (
    <section id="como-calculamos" className="mt-10">
      <div className="mb-3 flex items-center gap-2">
        <BookOpen className="size-4 text-emerald-300" />
        <h2 className="text-sm font-semibold text-white">Como calculamos</h2>
        <span className="text-[11px] text-slate-500">· markup, margem e boas práticas</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {FORMULAS.map((item) => (
          <Card key={item.titulo} className="p-4 print-plain">
            <span className="grid size-8 place-items-center rounded-lg bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
              <item.icon className="size-4" />
            </span>
            <h3 className="mt-2.5 text-xs font-semibold text-white">{item.titulo}</h3>
            <code className="num mt-1 block rounded bg-black/40 px-2 py-1 text-[10px] text-emerald-200/90">
              {item.formula}
            </code>
            <p className="mt-2 text-[11px] leading-snug text-slate-400">{item.texto}</p>
          </Card>
        ))}
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {GUIA_MARKUP.map((faixa) => (
          <Card
            key={faixa.faixa}
            className={`bg-gradient-to-br p-4 print-plain ${faixa.cor}`}
          >
            <p className="num text-[11px] font-semibold uppercase tracking-wide text-slate-300">
              {faixa.faixa}
            </p>
            <h3 className="mt-1 text-xs font-semibold text-white">{faixa.titulo}</h3>
            <p className="mt-1.5 text-[11px] leading-snug text-slate-400">{faixa.descricao}</p>
          </Card>
        ))}
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Card className="p-4 print-plain">
          <h3 className="text-xs font-semibold text-white">Checklist antes de publicar o preço</h3>
          <ul className="mt-2 space-y-1.5 text-[11px] leading-snug text-slate-400">
            <li>• Some o frete que você subsidia — ele come margem silenciosamente.</li>
            <li>• Confirme a comissão real do canal na sua categoria (muda por reputação e faixa de preço).</li>
            <li>• Guarde de 10% a 15% de folga para cupom, troca e devolução.</li>
            <li>• Compare com 3 concorrentes do mesmo tecido e acabamento, não com o preço mais barato do app.</li>
            <li>• Calcule o ponto de equilíbrio: quantas peças por mês cobrem seus custos fixos.</li>
          </ul>
        </Card>
        <Card className="p-4 print-plain">
          <h3 className="text-xs font-semibold text-white">Perguntas frequentes</h3>
          <dl className="mt-2 space-y-2 text-[11px] leading-snug">
            <div>
              <dt className="font-medium text-slate-200">Markup ou margem?</dt>
              <dd className="text-slate-400">
                Markup é multiplicador sobre o custo; margem é percentual sobre o preço de venda. Margem de
                50% equivale a markup de 2x.
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-200">Por que o imposto entra no cálculo?</dt>
              <dd className="text-slate-400">
                No Simples Nacional o tributo é um percentual do faturamento, então sai do preço antes do
                lucro.
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-200">Como o app usa as APIs públicas?</dt>
              <dd className="text-slate-400">
                Selic, CDI e IPCA vêm do Banco Central (via BrasilAPI e SGS) e o câmbio vem da AwesomeAPI.
                Eles alimentam custo financeiro, correção inflacionária e preço em dólar/euro.
              </dd>
            </div>
          </dl>
        </Card>
      </div>
    </section>
  );
}
