#  GUIA COMPLETO: Deploy no GitHub + Cloudflare Pages

## O que vamos fazer?

Transformar o Agente de Precificação em um site estático hospedado gratuitamente no Cloudflare Pages, com deploy automático via GitHub.

**Custo:** R$ 0 (gratuito)
**Tempo:** ~10 minutos
**Resultado:** URL pública tipo `https://seu-agente.pages.dev`

---

## PARTE 1: Preparar os arquivos

### Arquivos necessários:

```
agente_precificacao-web/
├── index.html      ← O site completo (HTML + CSS + JS)
├── .gitignore      ← Arquivos ignorados
└── README.md       ← Documentação
```

### Verifique se está tudo certo:

1. Abra o `index.html` no navegador
2. Preencha os campos e clique em Calcular
3. Confirme que funciona antes de subir

---

## PARTE 2: Criar repositório no GitHub

### Passo 2.1: Criar conta no GitHub (se não tiver)

1. Acesse https://github.com
2. Clique em **Sign up**
3. Crie sua conta gratuita

### Passo 2.2: Criar novo repositório

1. Clique no **+** no canto superior direito → **New repository**
2. Preencha:
   - **Repository name**: `agente-precificacao` (ou outro nome)
   - **Description**: "Calculadora de precificação para confecção têxtil"
   - **Public** (marcado)
   - **Add a README file**: NÃO marcar (já temos o nosso)
3. Clique em **Create repository**

### Passo 2.3: Subir arquivos via navegador (mais fácil)

1. Na página do repositório criado, clique em **uploading an existing file**
2. Arraste os 3 arquivos:
   - `index.html`
   - `.gitignore`
   - `README.md`
3. Em "Commit changes", digite: "Primeiro commit"
4. Clique em **Commit changes**

### Passo 2.4: Ou via Git (se preferir terminal)

Abra o terminal na pasta dos arquivos:

```bash
git init
git add .
git commit -m "Primeiro commit - Agente de Precificação"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/agente-precificacao.git
git push -u origin main
```

Substitua `SEU_USUARIO` pelo seu nome de usuário no GitHub.

---

## PARTE 3: Deploy no Cloudflare Pages

### Passo 3.1: Criar conta no Cloudflare (se não tiver)

1. Acesse https://dash.cloudflare.com
2. Clique em **Sign up**
3. Confirme o email

### Passo 3.2: Criar aplicação Pages

1. No menu lateral, clique em **Workers & Pages**
2. Clique em **Create application**
3. Clique na aba **Pages**
4. Clique em **Connect to Git**

### Passo 3.3: Conectar GitHub

1. Clique em **Authorize Cloudflare Pages**
2. Autorize o acesso ao GitHub
3. Selecione **All repositories** ou escolha o repositório específico
4. Clique em **Install**

### Passo 3.4: Configurar o projeto

1. Selecione o repositório `agente-precificacao`
2. Clique em **Begin setup**
3. Preencha:
   - **Project name**: `agente-precificacao` (ou outro)
   - **Production branch**: `main`
   - **Framework preset**: `None`
   - **Build command**: (deixe VAZIO)
   - **Build output directory**: `/`
   - **Root directory**: `/`
4. Clique em **Save and Deploy**

### Passo 3.5: Aguardar deploy

1. O Cloudflare vai clonar o repositório
2. Fazer deploy do `index.html`
3. Em ~1 minuto, o status muda para **Active**
4. Clique no link gerado (ex: `https://agente-precificacao.pages.dev`)

---

## PARTE 4: Testar o site

1. Abra a URL gerada pelo Cloudflare
2. Preencha os campos:
   - Custo total do tecido: R$ 335
   - Quantidade de peças: 10
   - Outros custos: 0
3. Clique em **Calcular Precificação**
4. Confira os resultados

---

## PARTE 5: Domínio personalizado (opcional)

### Se você tem um domínio:

1. No Cloudflare Pages, vá em **Custom domains**
2. Clique em **Set up a custom domain**
3. Digite: `precificacao.seudominio.com.br`
4. Clique em **Continue**
5. O Cloudflare cria o registro DNS automaticamente
6. Aguarde ~5 minutos para propagar

### Se NÃO tem domínio:

Use a URL gratuita do Cloudflare:
- `https://agente-precificacao.pages.dev`

Funciona perfeitamente!

---

## PARTE 6: Fazer atualizações

### Quando quiser mudar algo no site:

1. Edite o `index.html` localmente
2. Faça commit e push:

```bash
git add .
git commit -m "Descrição da mudança"
git push
```

3. O Cloudflare detecta o push automaticamente
4. Faz deploy em ~1 minuto
5. O site já está atualizado!

---

##  RESUMO RÁPIDO

```
1. GitHub: Criar repositório + subir arquivos
2. Cloudflare: Conectar Git + configurar + deploy
3. Pronto: Site online em 5 minutos!
```

---

## 🐛 PROBLEMAS COMUNS

### "Build failed"
- Causa: Algum erro no HTML/JS
- Solução: Teste o `index.html` localmente antes de subir

### "Site não carrega"
- Causa: Arquivo `index.html` não está na raiz
- Solução: Verifique se o arquivo está no root do repositório

### "Deploy não atualiza"
- Causa: Push não foi no branch `main`
- Solução: Confirme que está fazendo push no branch correto

### "Domínio não funciona"
- Causa: DNS ainda não propagou
- Solução: Aguarde até 24h (geralmente 5 minutos)

---

##  VANTAGENS DO CLOUDFLARE PAGES

- ✅ **Gratuito**: 500 builds/mês, 100GB bandwidth
- ✅ **Rápido**: CDN global (200+ locais)
- ✅ **HTTPS automático**: Certificado SSL grátis
- ✅ **Deploy automático**: Push no Git = deploy
- ✅ **Domínio grátis**: `.pages.dev`
- ✅ **Sem servidor**: HTML estático, zero manutenção

---

##  PRONTO!

Seu Agente de Precificação está online e funcionando!

**URL de exemplo:** `https://agente-precificacao.pages.dev`

Compartilhe com seus clientes e comece a usar!
