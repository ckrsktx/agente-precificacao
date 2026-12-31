import { describe, expect, it } from "vitest";
import {
  calcular,
  comCambio,
  custoUnitarioItens,
  margemNoPreco,
  precoGondola,
  precoParaMargem,
  precoPorCanal,
  type Parametros,
} from "../lib/pricing";

const base: Parametros = {
  quantidade: 10,
  itens: [{ id: "tecido", nome: "Tecido", valor: 1000, tipo: "lote" }],
  comissaoPct: 0,
  cartaoPct: 0,
  impostoPct: 0,
  outrosPct: 0,
  freteGratisUnit: 0,
  margemAlvoPct: 50,
  markupAlvo: 2,
  custosFixosMensais: 0,
  diasEstoque: 0,
  precoMedioMercado: 0,
  selicAnualPct: 0,
  ipca12mPct: 0,
};

describe("custo unitário", () => {
  it("divide custos de lote e mantém custos por unidade", () => {
    const linhas = custoUnitarioItens(
      [
        { id: "a", nome: "Tecido", valor: 1000, tipo: "lote" },
        { id: "b", nome: "Embalagem", valor: 2, tipo: "unidade" },
      ],
      10,
    );
    expect(linhas[0].valorUnitario).toBe(100);
    expect(linhas[1].valorUnitario).toBe(2);
    expect(linhas[0].valorTotal).toBe(1000);
    expect(linhas[1].valorTotal).toBe(20);
  });

  it("protege contra quantidade zero", () => {
    const linhas = custoUnitarioItens([{ id: "a", nome: "X", valor: 100, tipo: "lote" }], 0);
    expect(linhas[0].valorUnitario).toBe(100);
  });
});

describe("métodos de precificação", () => {
  it("sem taxas, margem de 50% dobra o custo", () => {
    const resultado = calcular(base);
    expect(resultado.custoUnitario).toBe(100);
    expect(resultado.precoSugerido).toBe(200);
    expect(resultado.margemRealPct).toBe(50);
    expect(resultado.lucroUnitario).toBe(100);
  });

  it("embute as taxas variáveis no preço por margem", () => {
    const resultado = calcular({ ...base, cartaoPct: 10, margemAlvoPct: 30 });
    // 100 / (1 - 0.10 - 0.30) = 166,67
    expect(resultado.precoSugerido).toBeCloseTo(166.67, 2);
    expect(resultado.margemRealPct).toBeCloseTo(30, 1);
  });

  it("markup multiplica o custo com frete incluso", () => {
    const resultado = calcular({ ...base, markupAlvo: 2.5, freteGratisUnit: 10 });
    expect(resultado.precoMarkup).toBe(275);
    expect(resultado.custoBaseComFrete).toBe(110);
  });

  it("sinaliza inviabilidade quando taxas + margem passam de 100%", () => {
    const resultado = calcular({ ...base, comissaoPct: 40, cartaoPct: 30, margemAlvoPct: 40 });
    expect(resultado.precoMargem).toBe(0);
    expect(resultado.viavel).toBe(false);
  });
});

describe("margem, desconto e equilíbrio", () => {
  it("calcula margem em um preço qualquer", () => {
    expect(margemNoPreco(200, 100, 0)).toEqual({ lucro: 100, margemPct: 50 });
    expect(margemNoPreco(200, 100, 0.1).margemPct).toBeCloseTo(40, 4);
  });

  it("desconto máximo leva o lucro a zero", () => {
    const resultado = calcular(base);
    expect(resultado.precoSugerido).toBe(200);
    expect(resultado.descontoMaximoReais).toBe(100);
    expect(resultado.descontoMaximoPct).toBe(50);
  });

  it("ponto de equilíbrio usa o lucro unitário", () => {
    const resultado = calcular({ ...base, custosFixosMensais: 3000 });
    expect(resultado.pontosEquilibrio).toBe(30);
  });

  it("custo financeiro aplica a Selic proporcional aos dias", () => {
    const resultado = calcular({ ...base, selicAnualPct: 15, diasEstoque: 73 });
    expect(resultado.custoFinanceiroUnit).toBeCloseTo(3, 2);
  });

  it("corrige o preço pelo IPCA e converte moeda", () => {
    const resultado = calcular({ ...base, ipca12mPct: 10 });
    expect(resultado.precoCorrigidoIPCA).toBe(220);
    const comDolar = comCambio(resultado, 5, 5.5);
    expect(comDolar.precoEmDolar).toBe(40);
    expect(comDolar.precoEmEuro).toBeCloseTo(36.36, 2);
  });
});

describe("arredondamento de gôndola", () => {
  it("termina em ,90", () => {
    expect(precoGondola(124.3)).toBe(119.9);
    expect(precoGondola(199.9)).toBe(199.9);
    expect(precoGondola(0)).toBe(0);
  });
});

describe("preço por canal", () => {
  it("canal com comissão maior exige preço maior", () => {
    const precos = precoPorCanal(100, 30, [
      { id: "propria", nome: "Loja", comissaoPct: 0, cartaoPct: 0, freteGratisUnit: 0 },
      { id: "ml", nome: "Mercado Livre", comissaoPct: 16, cartaoPct: 0, freteGratisUnit: 0 },
    ]);
    expect(precos[0].preco).toBeCloseTo(precoParaMargem(100, 0, 0.3), 2);
    expect(precos[1].preco).toBeGreaterThan(precos[0].preco);
    expect(precos[1].pctVariavel).toBe(16);
  });
});

describe("cenários sazonais", () => {
  it("gera 24 cenários (6 épocas × 4 faixas)", () => {
    const resultado = calcular(base);
    expect(resultado.cenarios).toHaveLength(24);
    const natalPremium = resultado.cenarios.find(
      (cenario) => cenario.epoca.includes("Natal") && cenario.faixa === "Premium",
    );
    expect(natalPremium?.markup).toBe(4.5);
    expect(natalPremium?.preco).toBe(450);
  });
});

describe("comparação com o mercado", () => {
  it("classifica acima, abaixo e na média", () => {
    const acima = calcular({ ...base, precoMedioMercado: 100 });
    expect(acima.comparacao.posicao).toBe("acima");

    const abaixo = calcular({ ...base, precoMedioMercado: 400 });
    expect(abaixo.comparacao.posicao).toBe("abaixo");

    const media = calcular({ ...base, precoMedioMercado: 200 });
    expect(media.comparacao.posicao).toBe("na_media");
  });

  it("avisa quando não há preço de mercado informado", () => {
    const resultado = calcular(base);
    expect(resultado.comparacao.precoMedio).toBe(0);
    expect(resultado.comparacao.observacao).toContain("Informe");
  });
});
