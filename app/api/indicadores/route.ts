import { buscarIndicadores } from "@/lib/indicadores";

export const revalidate = 1800;

export async function GET() {
  try {
    const indicadores = await buscarIndicadores();
    return Response.json(indicadores, {
      headers: {
        "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
      },
    });
  } catch {
    // A rota nunca deve falhar: o app precisa funcionar offline.
    return Response.json(
      {
        selic: 15,
        cdi: 14.9,
        ipcaMensal: 0.25,
        ipca12m: 4.5,
        usdBrl: 5.45,
        eurBrl: 5.9,
        atualizadoEm: new Date().toISOString(),
        aoVivo: false,
        fontes: [],
        avisos: ["Não foi possível consultar as APIs públicas agora."],
      },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }
}
