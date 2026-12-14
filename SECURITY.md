# Política de segurança

## Como comunicar uma vulnerabilidade

Use o [formulário privado de segurança do GitHub](https://github.com/ThalesMMS/Listas-Exercicios/security/advisories/new)
para relatar falhas no portal, nos aplicativos Android e iOS ou nas ferramentas
de empacotamento. Evite publicar detalhes da falha em issues ou pull requests.

Se possível, inclua os seguintes dados no relato.

- A página ou o componente afetado e a versão ou o commit testado.
- O navegador, o sistema operacional ou a versão do Node.js utilizada.
- Os passos mínimos para reproduzir o problema com dados fictícios.
- O comportamento esperado, o resultado observado e o impacto da falha.

Remova senhas, tokens e dados pessoais de capturas de tela e registros.
Use o próprio relato privado para acompanhar a análise e combinar a divulgação
da correção.

## Atualizações

As correções são publicadas na branch `main`. Para usar uma correção nas
dependências dos aplicativos móveis, atualize a cópia local, execute `npm ci`
e [gere novamente o aplicativo](README.md#build-para-apps-móveis).
