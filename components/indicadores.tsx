"use client";

import { useEffect, useState } from "react";
import { Activity, RefreshCw, Wifi, WifiOff } from "lucide-react";
import { INDICADORES_REFERENCIA, type Indicadores } from "@/lib/indicadores";
import { formatarDataHora } from "@/lib/format";
import { Badge, Card, CardHeader } from "./ui";

const REFERENCIA: Indicadores = {
  ...INDICADORES_REFERENCIA,
  atualizadoEm: "",
  aoVivo: false,
  fontes: [],
  avisos: ["Carregando indicadores..."],
};

export function useIndicadores() {
  const [dados, setDados] = useState<Indicadores>(REFERENCIA);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const controle = new AbortController();
    fetch("/api/indicadores", { signal: controle.signal })
      .then((resposta) => resposta.json())
      .then((json: Indicadores) => {
        if (typeof json?.selic === "number") setDados(json);
      })
      .catch(() => {
        /* mantém os valores de referência */
      })
      .finally(() => setCarregando(false));

    return () => controle.abort();
  }, []);

  return { indicadores: dados, carregando };
}

export function IndicadoresCard({
  indicadores,
  carregando,
}: {
  indicadores: Indicadores;
  carregando: boolean;
}) {
  const itens = [
    { rotulo: "Selic", valor: `${indicadores.selic.toFixed(2).replace(".", ",")}%` },
    { rotulo: "CDI", valor: `${indicadores.cdi.toFixed(2).replace(".", ",")}%` },
    { rotulo: "IPCA 12m", valor: `${indicadores.ipca12m.toFixed(2).replace(".", ",")}%` },
    { rotulo: "Dólar", valor: `R$ ${indicadores.usdBrl.toFixed(2).replace(".", ",")}` },
    { rotulo: "Euro", valor: `R$ ${indicadores.eurBrl.toFixed(2).replace(".", ",")}` },
  ];

  return (
    <Card className="print-plain">
      <CardHeader
        icon={<Activity className="size-4" />}
        title="Indicadores econômicos"
        subtitle="APIs públicas: Banco Central, BrasilAPI e câmbio"
        right={
          carregando ? (
            <RefreshCw className="size-4 animate-spin text-slate-500" />
          ) : indicadores.aoVivo ? (
            <Badge tone="success">
              <Wifi className="size-3" /> ao vivo
            </Badge>
          ) : (
            <Badge tone="warning">
              <WifiOff className="size-3" /> referência
            </Badge>
          )
        }
      />
      <div className="p-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {itens.map((item) => (
            <div key={item.rotulo} className="rounded-lg border border-white/8 bg-black/20 px-2.5 py-2">
              <p className="text-[10px] uppercase tracking-wide text-slate-500">{item.rotulo}</p>
              <p className="num text-sm font-semibold text-white">{item.valor}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-slate-500">
          <span>
            {indicadores.atualizadoEm
              ? `Atualizado em ${formatarDataHora(indicadores.atualizadoEm)}`
              : "Consultando APIs públicas..."}
            {indicadores.fontes.length ? ` · ${indicadores.fontes.join(" · ")}` : ""}
          </span>
          {!indicadores.aoVivo && indicadores.avisos.length ? (
            <span className="text-amber-400/80">
              ({indicadores.avisos[0]} usando valores de referência)
            </span>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
