/**
 * Indicadores econômicos usados na precificação, obtidos de APIs públicas e
 * gratuitas (sem chave):
 *
 *  - BrasilAPI      → Selic e CDI (Banco Central)
 *  - BCB SGS 13522  → IPCA acumulado em 12 meses
 *  - AwesomeAPI     → câmbio USD/BRL e EUR/BRL
 *  - Frankfurter    → câmbio de reserva
 *  - open.er-api    → câmbio de reserva
 *
 * Se todas falharem (offline, bloqueio de rede), o app devolve valores de
 * referência marcados como `aoVivo: false` — nunca quebra a tela.
 */

export interface Indicadores {
  selic: number;
  cdi: number;
  ipcaMensal: number;
  ipca12m: number;
  usdBrl: number;
  eurBrl: number;
  atualizadoEm: string;
  aoVivo: boolean;
  fontes: string[];
  avisos: string[];
}

/** Valores de referência (usados quando nenhuma API responde). */
export const INDICADORES_REFERENCIA: Omit<Indicadores, "atualizadoEm" | "aoVivo" | "fontes" | "avisos"> = {
  selic: 15,
  cdi: 14.9,
  ipcaMensal: 0.25,
  ipca12m: 4.5,
  usdBrl: 5.45,
  eurBrl: 5.9,
};

const TIMEOUT_MS = 7000;

async function getJson<T>(url: string, headers: Record<string, string> = {}): Promise<T> {
  const resposta = await fetch(url, {
    headers: { accept: "application/json", ...headers },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
  if (!resposta.ok) throw new Error(`${url} → HTTP ${resposta.status}`);
  return (await resposta.json()) as T;
}

const paraNumero = (v: unknown): number => {
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  const n = Number.parseFloat(String(v ?? "").replace(/\./g, "").replace(",", "."));
  if (Number.isFinite(n)) return n;
  const n2 = Number.parseFloat(String(v ?? ""));
  return Number.isFinite(n2) ? n2 : 0;
};

async function buscarTaxas(): Promise<{ selic: number; cdi: number; ipcaMensal: number }> {
  const dados = await getJson<Array<{ nome: string; valor: number }>>(
    "https://brasilapi.com.br/api/taxas/v1",
  );
  const encontrar = (nome: string) =>
    paraNumero(dados.find((t) => t.nome?.toLowerCase().includes(nome))?.valor);
  return { selic: encontrar("selic"), cdi: encontrar("cdi"), ipcaMensal: encontrar("ipca") };
}

async function buscarIpca12m(): Promise<number> {
  const dados = await getJson<Array<{ data: string; valor: string }>>(
    "https://api.bcb.gov.br/dados/serie/bcdata.sgs.13522/dados/ultimos/1?formato=json",
  );
  return paraNumero(dados.at(-1)?.valor);
}

async function buscarCambioAwesome(): Promise<{ usdBrl: number; eurBrl: number }> {
  const dados = await getJson<Record<string, { bid: string }>>(
    "https://economia.awesomeapi.com.br/last/USD-BRL,EUR-BRL",
  );
  return { usdBrl: paraNumero(dados.USDBRL?.bid), eurBrl: paraNumero(dados.EURBRL?.bid) };
}

async function buscarCambioFrankfurter(): Promise<{ usdBrl: number; eurBrl: number }> {
  const dados = await getJson<{ rates: Record<string, number> }>(
    "https://api.frankfurter.app/latest?from=USD&to=BRL,EUR",
  );
  const brl = paraNumero(dados.rates?.BRL);
  const eur = paraNumero(dados.rates?.EUR);
  return { usdBrl: brl, eurBrl: eur > 0 ? brl / eur : 0 };
}

async function buscarCambioErApi(): Promise<{ usdBrl: number; eurBrl: number }> {
  const dados = await getJson<{ rates: Record<string, number> }>(
    "https://open.er-api.com/v6/latest/USD",
  );
  const brl = paraNumero(dados.rates?.BRL);
  const eur = paraNumero(dados.rates?.EUR);
  return { usdBrl: brl, eurBrl: eur > 0 ? brl / eur : 0 };
}

export async function buscarIndicadores(): Promise<Indicadores> {
  const avisos: string[] = [];
  const fontes: string[] = [];
  const valores = { ...INDICADORES_REFERENCIA };

  const [taxas, ipca, cambioAwesome] = await Promise.allSettled([
    buscarTaxas(),
    buscarIpca12m(),
    buscarCambioAwesome(),
  ]);

  if (taxas.status === "fulfilled" && (taxas.value.selic > 0 || taxas.value.cdi > 0)) {
    if (taxas.value.selic > 0) valores.selic = taxas.value.selic;
    if (taxas.value.cdi > 0) valores.cdi = taxas.value.cdi;
    if (taxas.value.ipcaMensal > 0) valores.ipcaMensal = taxas.value.ipcaMensal;
    fontes.push("BrasilAPI/BCB");
  } else {
    avisos.push("Selic/CDI indisponíveis no momento.");
  }

  if (ipca.status === "fulfilled" && ipca.value > 0) {
    valores.ipca12m = ipca.value;
    fontes.push("BCB SGS 13522");
  } else if (valores.ipcaMensal > 0) {
    // A BrasilAPI publica o IPCA acumulado em 12 meses; serve de reserva.
    valores.ipca12m = valores.ipcaMensal;
    fontes.push("BrasilAPI (IPCA 12m)");
  } else {
    avisos.push("IPCA 12 meses indisponível no momento.");
  }

  let cambioOk = false;
  if (cambioAwesome.status === "fulfilled" && cambioAwesome.value.usdBrl > 0) {
    valores.usdBrl = cambioAwesome.value.usdBrl;
    if (cambioAwesome.value.eurBrl > 0) valores.eurBrl = cambioAwesome.value.eurBrl;
    fontes.push("AwesomeAPI");
    cambioOk = true;
  }

  if (!cambioOk) {
    for (const [nome, buscar] of [
      ["Frankfurter", buscarCambioFrankfurter],
      ["open.er-api", buscarCambioErApi],
    ] as const) {
      try {
        const cambio = await buscar();
        if (cambio.usdBrl > 0) {
          valores.usdBrl = cambio.usdBrl;
          if (cambio.eurBrl > 0) valores.eurBrl = cambio.eurBrl;
          fontes.push(nome);
          cambioOk = true;
          break;
        }
      } catch {
        // tenta a próxima fonte
      }
    }
  }
  if (!cambioOk) avisos.push("Câmbio indisponível no momento.");

  const aoVivo = fontes.length > 0;

  return {
    ...valores,
    atualizadoEm: new Date().toISOString(),
    aoVivo,
    fontes,
    avisos,
  };
}
