# Compiladores - Lista D (interativa)

Resolucao comentada e passo a passo das 5 questoes da Lista D de Compiladores,
baseada no `Explainer-Template` como copia independente.

## Como abrir

Abra `index.html` no navegador. A lista funciona via `file://`, sem build e sem
dependencias externas.

- Hub: `index.html`
- Questao: `question.html?q=<id>`

## Temas

| Q | Tema | Conceitos centrais |
| --- | --- | --- |
| Q1 | Despacho dinamico e SELF_TYPE | heranca, override, `new SELF_TYPE`, tipo dinamico do receptor |
| Q2 | Gerenciamento de memoria | contagem de referencias, liberacao em cascata, ciclos |
| Q3 | Geracao de codigo | maquina de pilha sem frame pointer, offsets de `$sp` |
| Q4 | Alocacao de registradores | CFG, vivacidade (USE/DEF, IN/OUT), RIG, coloracao |
| Q5 | Alocacao de registradores | etapa de simplify (remover grau `< k`) com `k = 3` |

## Navegacao

Em cada questao, avance os passos com **← →** ou **espaco**, ou use os botoes de
reproducao. Cada passo traz um visual (codigo, diagrama SVG ou tabela) e uma
explicacao do *porque* ao lado.
