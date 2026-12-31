# Deploy na Vercel

Guia do deploy deste app (Next.js) na Vercel — plano Hobby, custo zero.

## Opção 1 — painel da Vercel (recomendado)

1. Acesse [vercel.com/new](https://vercel.com/new) e conecte sua conta do GitHub.
2. Selecione o repositório `ckrsktx/agente-precificacao`.
3. Configurações (a Vercel já detecta tudo automaticamente):
   - **Framework Preset**: Next.js
   - **Root Directory**: `./`
   - **Build Command**: `next build`
   - **Output Directory**: `.next`
   - **Install Command**: `npm install`
   - **Environment Variables**: nenhuma é obrigatória
4. Clique em **Deploy**. O primeiro build leva ~1 minuto.
5. A URL de produção fica no formato `https://agente-precificacao.vercel.app`.

Todo `push` na branch de produção (`main`) gera um novo deploy automático, e cada Pull Request recebe
uma *Preview URL* própria.

## Opção 2 — CLI da Vercel

```bash
npm i -g vercel
vercel login
vercel            # deploy de preview
vercel --prod     # deploy de produção
```

## Variáveis de ambiente

Nenhuma obrigatória. As APIs públicas usadas (BrasilAPI, Banco Central, AwesomeAPI, Frankfurter,
open.er-api) não exigem chave.

Opcional:

| Variável | Uso |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Domínio público usado em metadados de compartilhamento |

## Como as APIs se comportam na Vercel

- A rota `/api/indicadores` roda como função server-side, com `revalidate = 1800` (cache de 30 min) e
  `Cache-Control: s-maxage=1800, stale-while-revalidate=86400` na CDN da Vercel.
- Cada consulta tem timeout de 7 segundos. Se todas as fontes falharem, a rota responde **200** com
  valores de referência (`aoVivo: false`) — a interface mostra o badge “referência” e nunca quebra.
- Não há cron, banco de dados ou funções de longa duração: o app fica dentro do plano gratuito.

## Domínio próprio

1. No projeto da Vercel, abra **Settings → Domains → Add**.
2. Informe o domínio (ex.: `precifica.seudominio.com.br`).
3. No seu provedor de DNS, crie o registro indicado:
   - domínio raiz → `A 76.76.21.21`
   - subdomínio → `CNAME cname.vercel-dns.com`
4. Aguarde a propagação (normalmente minutos). O HTTPS é emitido automaticamente.

## Checklist pós-deploy

- [ ] Página carrega e o preço sugerido aparece com os valores padrão.
- [ ] Badge dos indicadores mostra **ao vivo** (Selic/IPCA/câmbio vindos das APIs).
- [ ] Alterar um custo atualiza o preço em tempo real.
- [ ] Botão **Copiar link** gera URL que restaura os números em outra aba.
- [ ] Exportações JSON/CSV baixam arquivos válidos.
- [ ] **Imprimir/PDF** gera relatório legível em papel.
- [ ] Layout funciona em celular (barra fixa com o preço sugerido).

## Solução de problemas

| Sintoma | Causa provável | Solução |
| --- | --- | --- |
| Build falha em `typecheck` | erro de TypeScript | rode `npm run typecheck` localmente |
| Indicadores sempre “referência” | rede/API instável no build | é esperado no fallback; a tela continua funcional |
| 404 no deploy | arquivos fora do repositório | confirme que `app/` e `package.json` estão na raiz |
| Deploy não atualiza | push em outra branch | faça push na branch configurada como produção |
