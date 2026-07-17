#!/bin/bash

# Script de inicialização para o Agente de Precificação
# Este script ajuda a preparar o projeto para o GitHub

echo " Agente de Precificação - Setup Inicial"
echo "=========================================="
echo ""

# Verificar se o Git está instalado
if ! command -v git &> /dev/null; then
    echo "❌ Git não está instalado."
    echo "Por favor, instale o Git primeiro:"
    echo "  - Windows: https://git-scm.com/download/win"
    echo "  - Mac: brew install git"
    echo "  - Linux: sudo apt-get install git"
    exit 1
fi

echo "✅ Git encontrado: $(git --version)"
echo ""

# Verificar se já está em um repositório Git
if [ -d ".git" ]; then
    echo "⚠️  Já existe um repositório Git nesta pasta."
    echo "Se quiser recriar, remova a pasta .git primeiro:"
    echo "  rm -rf .git"
    echo ""
    read -p "Deseja continuar mesmo assim? (s/N): " resposta
    if [ "$resposta" != "s" ] && [ "$resposta" != "S" ]; then
        echo "Setup cancelado."
        exit 0
    fi
else
    echo "📁 Inicializando repositório Git..."
    git init
    echo "✅ Repositório inicializado."
    echo ""
fi

# Adicionar arquivos
echo " Adicionando arquivos ao Git..."
git add .
echo "✅ Arquivos adicionados."
echo ""

# Fazer primeiro commit
echo "💾 Fazendo primeiro commit..."
git commit -m "Primeiro commit - Agente de Precificação Textil"
echo "✅ Primeiro commit feito."
echo ""

# Verificar branch
echo "🔀 Verificando branch..."
BRANCH=$(git branch --show-current)
if [ "$BRANCH" != "main" ]; then
    echo "Mudando branch para 'main'..."
    git branch -M main
    echo "✅ Branch renomeado para 'main'."
else
    echo "✅ Já está no branch 'main'."
fi
echo ""

# Instruções próximas
echo "=========================================="
echo "✅ Setup concluído!"
echo ""
echo "📋 PRÓXIMOS PASSOS:"
echo ""
echo "1. Criar repositório no GitHub:"
echo "   - Acesse: https://github.com/new"
echo "   - Nome: agente-precificacao"
echo "   - Público"
echo "   - NÃO marcar 'Add README'"
echo ""
echo "2. Conectar ao GitHub:"
echo "   git remote add origin https://github.com/SEU_USUARIO/agente-precificacao.git"
echo "   git push -u origin main"
echo ""
echo "3. Deploy no Cloudflare Pages:"
echo "   - Acesse: https://dash.cloudflare.com"
echo "   - Workers & Pages → Create → Pages"
echo "   - Connect to Git"
echo "   - Selecionar repositório"
echo "   - Build command: (vazio)"
echo "   - Output directory: /"
echo ""
echo "4. Site online! 🎉"
echo ""
echo "=========================================="
echo "Dúvidas? Veja o arquivo DEPLOY.md"
echo "=========================================="
