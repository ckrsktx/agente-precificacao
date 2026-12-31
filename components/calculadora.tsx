"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Calculator, Code2, Sparkles } from "lucide-react";
import {
  calcular,
  comCambio,
  type Parametros,
  type ResultadoPrecificacao,
} from "@/lib/pricing";
import { CANAIS, PARAMETROS_INICIAIS } from "@/lib/presets";
import { formatBRL, formatPct } from "@/lib/format";
import { CustosEditor } from "./custos";
import { CanalEditor } from "./canal";
import { EstrategiaEditor } from "./estrategia";
import {
  Alertas,
  ComparativoMetodos,
  ComposicaoPreco,
  Metricas,
  PrecoEmMoeda,
  ResultadoDestaque,
} from "./resultado";
import { CenariosSazonais } from "./cenarios";
import { CanaisComparativo, MercadoPanel } from "./comparativo";
import { IndicadoresCard, useIndicadores } from "./indicadores";
import { RelatorioPanel, type SimulacaoSalva } from "./relatorio";
import { GuiaRapido } from "./guia";
import { Badge, Card } from "./ui";

const CHAVE_PARAMS = "precifica:v2:parametros";
const CHAVE_CANAL = "precifica:v2:canal";
const CHAVE_HISTORICO = "precifica:v2:historico";

const codificar = (dados: unknown) =>
  btoa(encodeURIComponent(JSON.stringify(dados))).replace(/=+$/, "");

const decodificar = <T,>(texto: string): T | null => {
  try {
    return JSON.parse(decodeURIComponent(atob(texto))) as T;
  } catch {
    return null;
  }
};

export function Calculadora() {
  const [params, setParams] = useState<Parametros>(PARAMETROS_INICIAIS);
  const [canalAtivo, setCanalAtivo] = useState<string>("instagram");
  const [simulacoes, setSimulacoes] = useState<SimulacaoSalva[]>([]);
  const [link, setLink] = useState("");
  const [hidratado, setHidratado] = useState(false);
  const jaTinhaSalvo = useRef(false);

  const { indicadores, carregando } = useIndicadores();

  /* -------------------------------------------------- hidratação inicial */
  useEffect(() => {
    const url = new URL(window.location.href);
    const dados = url.searchParams.get("d");
    if (dados) {
      const doLink = decodificar<Parametros>(dados);
      if (doLink?.itens) {
        setParams({ ...PARAMETROS_INICIAIS, ...doLink });
        setHidratado(true);
        return;
      }
    }
    try {
      const salvo = window.localStorage.getItem(CHAVE_PARAMS);
      if (salvo) {
        const parsed = JSON.parse(salvo) as Parametros;
        if (parsed?.itens) {
          setParams({ ...PARAMETROS_INICIAIS, ...parsed });
          jaTinhaSalvo.current = true;
        }
      }
      const canalSalvo = window.localStorage.getItem(CHAVE_CANAL);
      if (canalSalvo) setCanalAtivo(canalSalvo);
      const historico = window.localStorage.getItem(CHAVE_HISTORICO);
      if (historico) {
        const parsed = JSON.parse(historico) as SimulacaoSalva[];
        if (Array.isArray(parsed)) setSimulacoes(parsed);
      }
    } catch {
      /* localStorage indisponível */
    }
    setHidratado(true);
  }, []);

  /* ------------------------------------------------------- persistência */
  useEffect(() => {
    if (!hidratado) return;
    try {
      window.localStorage.setItem(CHAVE_PARAMS, JSON.stringify(params));
      window.localStorage.setItem(CHAVE_CANAL, canalAtivo);
    } catch {
      /* ignora quota */
    }
    setLink(`${window.location.origin}${window.location.pathname}?d=${codificar(params)}`);
  }, [params, canalAtivo, hidratado]);

  useEffect(() => {
    if (!hidratado) return;
    try {
      window.localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(simulacoes));
    } catch {
      /* ignora quota */
    }
  }, [simulacoes, hidratado]);

  /* --------------------- sincroniza indicadores só na primeira visita */
  useEffect(() => {
    if (carregando || jaTinhaSalvo.current) return;
    if (indicadores.selic > 0) {
      setParams((anterior) => ({
        ...anterior,
        selicAnualPct: Number(indicadores.selic.toFixed(2)),
        ipca12mPct: Number(indicadores.ipca12m.toFixed(2)),
      }));
      jaTinhaSalvo.current = true;
    }
  }, [indicadores, carregando]);

  /* ---------------------------------------------------------- cálculos */
  const resultado: ResultadoPrecificacao = useMemo(() => {
    const base = calcular(params);
    return comCambio(base, indicadores.usdBrl, indicadores.eurBrl);
  }, [params, indicadores.usdBrl, indicadores.eurBrl]);

  const mudar = useCallback((parcial: Partial<Parametros>) => {
    setParams((anterior) => ({ ...anterior, ...parcial }));
  }, []);

  const escolherCanal = useCallback((id: string) => {
    const canal = CANAIS.find((item) => item.id === id);
    setCanalAtivo(id);
    if (canal) {
      setParams((anterior) => ({
        ...anterior,
        comissaoPct: canal.comissaoPct,
        cartaoPct: canal.cartaoPct,
        freteGratisUnit: canal.freteGratisUnit,
      }));
    }
  }, []);

  const salvarSimulacao = useCallback(() => {
    const agora = new Date();
    const nome = `Lote ${params.quantidade} pç · ${formatBRL(resultado.precoSugerido)} · ${agora.toLocaleDateString(
      "pt-BR",
    )} ${agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
    setSimulacoes((anteriores) =>
      [
        {
          id: `sim-${agora.getTime()}`,
          nome,
          criadoEm: agora.toISOString(),
          precoSugerido: resultado.precoSugerido,
          parametros: params,
        },
        ...anteriores,
      ].slice(0, 12),
    );
  }, [params, resultado.precoSugerido]);

  return (
    <main className="mx-auto w-full max-w-[1440px] px-3 pb-28 pt-3 sm:px-5 lg:pb-12">
      <Header indicadores={indicadores} carregando={carregando} />

      <section className="mt-5 grid gap-4 lg:grid-cols-[minmax(320px,400px)_minmax(0,1fr)]">
        {/* ------------------------------------------------------ coluna 1 */}
        <div className="space-y-4">
          <CustosEditor params={params} onMudar={mudar} />
          <CanalEditor params={params} canalAtivo={canalAtivo} onMudar={mudar} onCanal={escolherCanal} />
          <EstrategiaEditor params={params} onMudar={mudar} />
        </div>

        {/* ------------------------------------------------------ coluna 2 */}
        <div className="space-y-4">
          <ResultadoDestaque resultado={resultado} />
          <Alertas alertas={resultado.alertas} />

          <div className="grid gap-4 xl:grid-cols-2">
            <ComposicaoPreco resultado={resultado} />
            <ComparativoMetodos resultado={resultado} />
          </div>

          <Metricas resultado={resultado} />

          <div className="grid gap-4 xl:grid-cols-2">
            <CanaisComparativo
              params={params}
              resultado={resultado}
              canalAtivo={canalAtivo}
              onCanal={escolherCanal}
            />
            <MercadoPanel
              resultado={resultado}
              onPrecoMedio={(valor) => mudar({ precoMedioMercado: valor })}
            />
          </div>

          <CenariosSazonais cenarios={resultado.cenarios} params={params} />

          <IndicadoresCard indicadores={indicadores} carregando={carregando} />

          <RelatorioPanel
            params={params}
            resultado={resultado}
            indicadores={indicadores}
            linkCompartilhavel={link}
            simulacoes={simulacoes}
            onSalvar={salvarSimulacao}
            onRestaurar={(simulacao) => {
              setParams({ ...PARAMETROS_INICIAIS, ...simulacao.parametros });
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onRemover={(id) => setSimulacoes((anteriores) => anteriores.filter((s) => s.id !== id))}
            onReset={() => {
              setParams(PARAMETROS_INICIAIS);
              setCanalAtivo("instagram");
            }}
          />

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-4 print-plain">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Preço para exportação
              </h3>
              <div className="mt-2">
                <PrecoEmMoeda
                  resultado={resultado}
                  usdBrl={indicadores.usdBrl}
                  eurBrl={indicadores.eurBrl}
                />
              </div>
              <p className="mt-2 text-[10px] leading-snug text-slate-500">
                Conversão pelo câmbio do dia. Para exportar, some frete internacional, impostos de
                importação do destino e a taxa da plataforma de pagamento.
              </p>
            </Card>
            <Card className="p-4 print-plain">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Resumo do lote
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs">
                <Linha rotulo="Peças" valor={`${params.quantidade} un.`} />
                <Linha rotulo="Custo total" valor={formatBRL(resultado.custoTotalLote)} />
                <Linha rotulo="Custo por peça" valor={formatBRL(resultado.custoBaseComFrete)} />
                <Linha rotulo="Receita projetada" valor={formatBRL(resultado.receitaLote)} />
                <Linha rotulo="Taxas do canal" valor={formatBRL(resultado.despesasVariaveisLote)} />
                <Linha
                  rotulo="Lucro projetado"
                  valor={formatBRL(resultado.lucroLote)}
                  destaque
                />
                <Linha rotulo="Margem" valor={formatPct(resultado.margemRealPct)} />
              </ul>
            </Card>
          </div>
        </div>
      </section>

      <GuiaRapido />

      <footer className="mt-10 flex flex-col items-center gap-2 border-t border-white/8 pt-6 text-center">
        <p className="text-[11px] text-slate-500">
          Precifica · dados calculados no seu navegador. Indicadores via BrasilAPI, Banco Central e
          AwesomeAPI.
        </p>
        <div className="flex items-center gap-3 text-[11px] text-slate-500">
          <a
            className="inline-flex items-center gap-1 transition-colors hover:text-slate-300"
            href="https://github.com/ckrsktx/agente-precificacao"
            target="_blank"
            rel="noreferrer"
          >
            <Code2 className="size-3" /> Código aberto
          </a>
          <span>·</span>
          <span>Next.js + Vercel</span>
          <span>·</span>
          <span>Feito para confecções brasileiras</span>
        </div>
      </footer>

      {/* --------------------------------------------- barra fixa no mobile */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#070c14]/95 px-3 py-2.5 backdrop-blur lg:hidden no-print">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-wide text-slate-500">Preço sugerido</p>
            <p className="num text-lg font-bold leading-tight text-white">
              {formatBRL(resultado.precoSugerido)}
            </p>
          </div>
          <div className="text-right">
            <p className="num text-[11px] text-emerald-300">lucro {formatBRL(resultado.lucroUnitario)}/pç</p>
            <p className="num text-[11px] text-slate-400">margem {formatPct(resultado.margemRealPct)}</p>
          </div>
        </div>
      </div>
    </main>
  );
}

function Linha({
  rotulo,
  valor,
  destaque,
}: {
  rotulo: string;
  valor: string;
  destaque?: boolean;
}) {
  return (
    <li className="flex items-center justify-between gap-2">
      <span className="text-slate-500">{rotulo}</span>
      <span className={`num font-medium ${destaque ? "text-emerald-300" : "text-slate-200"}`}>
        {valor}
      </span>
    </li>
  );
}

function Header({
  indicadores,
  carregando,
}: {
  indicadores: { selic: number; usdBrl: number; aoVivo: boolean };
  carregando: boolean;
}) {
  return (
    <header className="animate-rise">
      <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-300 to-emerald-600 text-emerald-950 shadow-lg shadow-emerald-500/20">
            <Calculator className="size-5" />
          </span>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-white sm:text-lg">
              Precifica <span className="text-gradient">· mercado</span>
            </h1>
            <p className="text-[11px] text-slate-400">
              Custo, markup, margem e taxas — com indicadores do Banco Central
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone={carregando ? "neutral" : indicadores.aoVivo ? "success" : "warning"}>
            <Sparkles className="size-3" />
            Selic {indicadores.selic.toFixed(2).replace(".", ",")}%
          </Badge>
          <Badge tone="info">US$ {indicadores.usdBrl.toFixed(2).replace(".", ",")}</Badge>
          <Badge tone="neutral">Sem cadastro</Badge>
        </div>
      </div>
    </header>
  );
}
