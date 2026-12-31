const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const brlCompact = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  notation: "compact",
  maximumFractionDigits: 1,
});

export const formatBRL = (valor: number): string => (Number.isFinite(valor) ? brl.format(valor) : "—");

export const formatBRLCompacto = (valor: number): string =>
  Number.isFinite(valor) ? brlCompact.format(valor) : "—";

export const formatPct = (valor: number, casas = 1): string =>
  Number.isFinite(valor) ? `${valor.toFixed(casas).replace(".", ",")}%` : "—";

export const formatNumero = (valor: number, casas = 0): string =>
  Number.isFinite(valor)
    ? new Intl.NumberFormat("pt-BR", {
        minimumFractionDigits: casas,
        maximumFractionDigits: casas,
      }).format(valor)
    : "—";

export const formatMoeda = (valor: number, moeda: "USD" | "EUR"): string =>
  Number.isFinite(valor)
    ? new Intl.NumberFormat("pt-BR", { style: "currency", currency: moeda }).format(valor)
    : "—";

/** Aceita "1.234,56", "1234.56", "12,5" e devolve número. */
export function paraNumero(texto: string): number {
  if (!texto) return 0;
  const limpo = texto
    .replace(/[^\d,.-]/g, "")
    .replace(/\.(?=\d{3}(\D|$))/g, "")
    .replace(",", ".");
  const valor = Number.parseFloat(limpo);
  return Number.isFinite(valor) ? valor : 0;
}

export function formatarDataHora(iso: string): string {
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
