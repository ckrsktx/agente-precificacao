# Agente de Precificação - Confecção Têxtil

Calculadora de precificação para confecções e marcas de moda, hospedada no Cloudflare Pages.

## Funcionalidades

- Calcula custo unitário baseado no custo total do tecido, produção e aviamentos
- Markup padrão de 2,5x sobre o custo unitário
- Preços diferenciados por época do ano (Verão, Outono, Inverno, Primavera, Black Friday, Natal)
- 4 faixas de preço por época: Liquidação, Normal, Acima da Média, Premium
- Guia de quando usar cada faixa baseado no preço médio do mercado
- Exportação de relatório em JSON
- Layout responsivo (desktop e mobile)
- Zoom bloqueado no mobile

## Deploy no Cloudflare Pages

### Passo 1: Criar repositório no GitHub

1. Crie um novo repositório no GitHub
2. Faça upload dos arquivos:
   - `index.html`
   - `.gitignore`
   - `README.md`

```bash
git init
git add .
git commit -m "Primeiro commit - Agente de Precificação"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/NOME_REPO.git
git push -u origin main
```

### Passo 2: Conectar ao Cloudflare Pages

1. Acesse [https://dash.cloudflare.com](https://dash.cloudflare.com)
2. Vá em **Workers & Pages** → **Create application** → **Pages**
3. Clique em **Connect to Git**
4. Autorize o Cloudflare a acessar seu GitHub
5. Selecione o repositório criado
6. Configurações do build:
   - **Framework preset**: None
   - **Build command**: (deixe vazio)
   - **Build output directory**: `/`
   - **Root directory**: `/`
7. Clique em **Save and Deploy**

### Passo 3: Aguardar deploy

O Cloudflare Pages vai:
- Clonar seu repositório
- Fazer deploy do `index.html`
- Gerar uma URL pública (ex: `https://seu-app.pages.dev`)

### Passo 4: Configurar domínio personalizado (opcional)

1. No Cloudflare Pages, vá em **Custom domains**
2. Clique em **Set up a custom domain**
3. Digite seu domínio (ex: `precificacao.seudominio.com.br`)
4. O Cloudflare vai criar o registro DNS automaticamente

## Atualizações

Toda vez que você fizer push no branch `main`, o Cloudflare Pages vai fazer deploy automático:

```bash
git add .
git commit -m "Atualização"
git push
```

## Estrutura do Projeto

```
.
├── index.html          # Aplicação completa (HTML + CSS + JS)
├── .gitignore          # Arquivos ignorados pelo Git
└── README.md           # Documentação
```

## Como usar

1. Preencha o custo total do tecido (com frete)
2. Informe a quantidade de peças do lote
3. Preencha os custos de produção e aviamentos
4. Clique em **Calcular Precificação**
5. Veja o preço sugerido e a tabela por época do ano
6. Baixe o relatório em JSON

## Tecnologias

- HTML5
- CSS3 (responsivo)
- JavaScript (vanilla, sem frameworks)
- Cloudflare Pages (hospedagem)
