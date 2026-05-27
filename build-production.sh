echo " Iniciando build de produção..."

if [ ! -f ".env.local" ]; then
    echo "  ATENÇÃO: Arquivo .env.local não encontrado!"
    echo " Copie o arquivo .env.local.template para .env.local e configure as variáveis."
    echo ""
    read -p "Deseja continuar mesmo assim? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo " Limpando build anterior..."
rm -rf dist

echo " Gerando build otimizado..."
npm run build

if [ $? -eq 0 ]; then
    echo ""
    echo " Build concluído com sucesso!"
    echo ""
    echo " Arquivos prontos para deploy na pasta: dist/"
    echo ""
    echo " Próximos passos:"
    echo "1. Faça upload de TODOS os arquivos da pasta 'dist' para sua Hostinger"
    echo "2. Certifique-se de que o arquivo .htaccess foi incluído"
    echo "3. Configure as URLs no Supabase (veja DEPLOY.md)"
    echo ""
    echo " Para mais detalhes, consulte o arquivo DEPLOY.md"
else
    echo ""
    echo " Erro ao gerar build!"
    echo "Verifique as mensagens de erro acima."
    exit 1
fi
