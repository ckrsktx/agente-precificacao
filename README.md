# Precifica · Calculadora de mercado para confecção

App web de **precificação de confecção têxtil** reconstruído do zero com stack moderna: calcula custo
unitário, markup, margem real, impostos, taxas de marketplace, ponto de equilíbrio, custo financeiro do
estoque e preço em dólar/euro — com indicadores econômicos vindos de **APIs públicas e gratuitas**.

**No ar:** <https://agente-precificacao-flax.vercel.app>
**Código:** <https://github.com/ckrsktx/agente-precificacao>

> Substitui a versão 1 (HTML/CSS/JS em arquivo único, preservada em [`legacy/index-v1.html`](legacy/index-v1.html)).

---

## ✨ O que muda em relação à versão anterior

| Versão 1 (Cloudflare Pages) | Versão 2 (Vercel) |
| --- | --- |
| 1 arquivo `index.html` | Next.js 16 + TypeScript + Tailwind CSS 4 |
| Só markup fixo de 2,5x | Markup **e** margem-alvo (markup divisor) |
| Não considerava taxas | Comissão, cartão, frete grátis, imposto e outras taxas |
| Sem validação | Motor de cálculo puro com 16 testes automatizados |
| Relatório em JSON | JSON, CSV/Excel, link compartilhável e PDF (impressão) |
| Valores fixos | Selic, CDI, IPCA 12m e câmbio via APIs públicas |
| Sem histórico | Simulações salvas no navegador |

---

## 🧮 O que o app calcula

- **Custo unitário** do lote (custos por lote e por unidade).
- **Preço por markup** (método tradicional da confecção).
- **Preço por margem-alvo**: `custo ÷ (1 − taxas% − margem%)` — o número realmente seguro.
- **Margem real** e **markup efetivo** do preço sugerido.
- **Composição do preço**: quanto vai para custo, taxas/impostos e lucro (gráfico de rosca).
- **Ponto de equilíbrio**: peças por mês para cobrir os custos fixos.
- **Desconto máximo** antes de zerar o lucro (margem de contribuição).
- **Custo financeiro do estoque** pela Selic e **correção pelo IPCA 12 meses**.
- **Comparação com o preço médio do mercado** e faixa competitiva (±15%).
- **Preço necessário em 9 canais** (Mercado Livre, Shopee, Amazon, Shein, TikTok Shop, loja própria...).
- **Calendário sazonal** (6 estações × 4 faixas de markup) com margem real de cada faixa.
- **Preço em USD e EUR** para exportação.
- **Alertas** de estrutura insalubre (taxas altas, margem apertada, preço fora do mercado).

## 🌐 APIs públicas usadas (todas gratuitas, sem chave)

| API | Dado | Uso no cálculo |
| --- | --- | --- |
| [BrasilAPI](https://brasilapi.com.br/docs) `/api/taxas/v1` | Selic, CDI, IPCA mensal | Custo de capital do estoque |
| [BCB SGS 13522](https://api.bcb.gov.br/dados/serie/bcdata.sgs.13522/dados/ultimos/1?formato=json) | IPCA acumulado 12 meses | Correção do preço |
| [AwesomeAPI](https://docs.awesomeapi.com.br/api-de-moedas) | USD/BRL e EUR/BRL | Preço para exportação |
| [Frankfurter](https://frankfurter.dev/) e [open.er-api](https://www.exchangerate-api.com/docs/free) | Câmbio (reserva) | Fallback automático |

As chamadas são feitas **no servidor** (`app/api/indicadores/route.ts`), com cache de 30 minutos,
`AbortSignal.timeout` de 7s e **fallback duplo**: se todas as APIs caírem, o app continua funcionando com
valores de referência sinalizados na interface (badge “referência” em vez de “ao vivo”).

## 🚀 Rodando localmente

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # 16 testes do motor de cálculo
npm run build    # build de produção
npm run start    # serve o build
```

Requisitos: Node.js 20.9+ (recomendado 22).

## ☁️ Deploy na Vercel

Projeto **Next.js** detectado automaticamente — sem configuração de build e sem variáveis de ambiente.

- Produção: <https://agente-precificacao-flax.vercel.app>
- Projeto na Vercel: `agente-precificacao` (time `ckrsktx`, plano Hobby)

Estado atual do deploy e como ativar o deploy automático por Git em [`DEPLOY.md`](DEPLOY.md).

## 🗂 Estrutura

```
app/
  layout.tsx                 metadata, fontes de sistema, fundo
  page.tsx                   server component → calculadora
  globals.css                Tailwind 4 + tokens visuais
  api/indicadores/route.ts   proxy com cache para as APIs públicas
components/
  calculadora.tsx            estado, persistência, URL compartilhável
  custos.tsx                 editor do lote
  canal.tsx                  canais de venda, taxas e impostos
  estrategia.tsx             markup, margem, Selic/IPCA
  resultado.tsx              preço sugerido, composição, métricas, alertas
  cenarios.tsx               calendário sazonal
  comparativo.tsx            preço por canal e posição de mercado
  indicadores.tsx            painel de indicadores econômicos
  relatorio.tsx              exportação, link e histórico
  guia.tsx                   fórmulas e boas práticas
  ui.tsx                     design system (Card, Badge, Button, campos...)
lib/
  pricing.ts                 motor de cálculo puro (sem React, testável)
  pricing.test.ts            testes (Vitest)
  indicadores.ts             integração com as APIs públicas
  presets.ts                 canais, impostos, épocas, parâmetros iniciais
  format.ts                  formatação pt-BR e parser numérico
legacy/index-v1.html         versão anterior em arquivo único
```

## ⚙️ Stack

- **[Next.js 16](https://nextjs.org/)** (App Router, Server Components, Turbopack)
- **[React 19](https://react.dev/)** + **TypeScript** (strict)
- **[Tailwind CSS 4](https://tailwindcss.com/)** — design system próprio, dark mode nativo
- **[Lucide](https://lucide.dev/)** para ícones
- **[Vitest](https://vitest.dev/)** para os testes do motor de cálculo
- **[Vercel](https://vercel.com/)** para deploy (Hobby, gratuito)

Sem banco de dados, sem login, sem cookies: os dados ficam no `localStorage` do usuário e o link
compartilhável carrega todo o estado na própria URL.

## 📐 Fórmulas

```
custo unitário        = custos do lote ÷ peças
preço por markup      = (custo unitário + frete grátis) × markup
preço por margem      = (custo unitário + frete grátis) ÷ (1 − taxas% − margem%)
lucro unitário        = preço × (1 − taxas%) − custo
margem real           = lucro ÷ preço
ponto de equilíbrio   = custos fixos mensais ÷ lucro unitário
desconto máximo       = preço − custo ÷ (1 − taxas%)
custo financeiro      = custo × Selic × dias de estoque ÷ 365
```

## ⚠️ Aviso

As taxas de marketplace e as alíquotas de imposto são **referências** e mudam por categoria, reputação e
faixa de preço. Confirme os valores no painel do seu canal e com o seu contador antes de publicar preços.

## 📄 Licença

MIT.
