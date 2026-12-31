# Deploy na Vercel

App Next.js rodando no plano **Hobby (gratuito)**.

## URLs

| Ambiente | URL |
| --- | --- |
| Produção | <https://agente-precificacao-flax.vercel.app> |
| Alias do time | <https://agente-precificacao-ckrsktx.vercel.app> |
| Painel | <https://vercel.com/ckrsktx/agente-precificacao> |

Projeto: `agente-precificacao` (`prj_5YiTdU2DUzbggXGcITiQzW0EcjkD`) · time `ckrsktx`
(`team_blV14U1n28igBZGPiZRSUlhP`) · framework `nextjs` · região `iad1`.

## Estado atual: build a partir do GitHub (sem integração Git)

A conta Vercel **não tem a conexão com o GitHub habilitada** (`Login Connection`). Sem ela a Vercel não
consegue importar o repositório, então o deploy foi montado assim:

- **Install Command**:
  `curl -fsSL https://codeload.github.com/ckrsktx/agente-precificacao/tar.gz/<commit>|tar xz --strip-components=1&&npm i`
- **Build Command**: `npx next build`

Ou seja: a Vercel baixa o código direto do GitHub no momento do build e roda o `next build` normal.
Nada de código é duplicado — a fonte é sempre o repositório.

### Como publicar uma atualização

1. Faça `git push` na branch `arena/c02ed753-agente-precificacao`.
2. Pegue o commit novo: `git rev-parse HEAD`.
3. Na Vercel, **Settings → Build & Development Settings → Install Command**, troque o SHA pelo novo.
4. **Deployments → Redeploy** (ou um novo deploy por API/CLI).

## Recomendado: ativar deploy automático por Git (1 clique)

1. Acesse <https://vercel.com/account/login-connections> e conecte sua conta do **GitHub** (`ckrsktx`).
2. Instale o app da Vercel no repositório em <https://github.com/apps/vercel>.
3. No projeto: **Settings → Git → Connect Git Repository** → selecione
   `ckrsktx/agente-precificacao` e a branch de produção.
4. **Settings → Build & Development Settings**: deixe Install Command e Build Command **vazios**
   (a Vercel detecta Next.js sozinha).
5. Deploy. A partir daí, cada `push` na branch de produção publica automaticamente e cada Pull Request
   ganha uma *Preview URL*.

## Opção CLI

```bash
npm i -g vercel
vercel login
vercel link          # aponta para o projeto agente-precificacao
vercel --prod
```

## Variáveis de ambiente

Nenhuma obrigatória. As APIs públicas usadas (BrasilAPI, Banco Central, AwesomeAPI, Frankfurter,
open.er-api) não exigem chave.

| Variável | Uso |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Opcional: domínio público em metadados de compartilhamento |

## Como as APIs se comportam na Vercel

- `/api/indicadores` roda como função server-side com `revalidate = 1800` e
  `Cache-Control: s-maxage=1800, stale-while-revalidate=86400` (cache na CDN).
- Cada consulta externa tem timeout de 7s e a rota tenta fontes em cascata
  (BrasilAPI/BCB → AwesomeAPI → Frankfurter → open.er-api).
- Se todas falharem, a rota responde **200** com valores de referência (`aoVivo: false`) e a interface
  mostra o badge “referência” — o cálculo nunca quebra.
- Sem cron, sem banco, sem funções de longa duração: tudo dentro do plano gratuito.

## Domínio próprio

1. Projeto → **Settings → Domains → Add**.
2. Informe o domínio (ex.: `precifica.seudominio.com.br`).
3. No DNS: domínio raiz → `A 76.76.21.21`; subdomínio → `CNAME cname.vercel-dns.com`.
4. HTTPS é emitido automaticamente após a propagação.

> Obs.: com **Deployment Protection** ligado, apenas domínios próprios ficam públicos. Se o link
> `.vercel.app` pedir login, desligue em *Settings → Deployment Protection → Vercel Authentication*.

## Checklist pós-deploy

- [x] Página carrega com o preço sugerido (R$ 102,59 no cenário padrão).
- [x] Badge de indicadores em **ao vivo** (Selic, CDI, IPCA, dólar e euro vindos das APIs).
- [x] Alterar um custo recalcula preço, margem e cenários em tempo real.
- [x] Copiar link restaura os números em outra aba.
- [x] Exportações JSON/CSV e impressão em PDF.
- [x] Layout responsivo com barra fixa de preço no celular.

## Solução de problemas

| Sintoma | Causa provável | Solução |
| --- | --- | --- |
| `NEXT_NO_VERSION` no build | `package.json` ausente na raiz enviada | garanta o download do repo no *Install Command* |
| Indicadores sempre “referência” | API externa fora ou bloqueio de rede | o fallback é esperado; a tela segue funcional |
| Link `.vercel.app` pede login | Deployment Protection ligado | desligue a proteção em Settings |
| Deploy não atualiza | SHA antigo no Install Command | atualize o SHA e faça Redeploy |
