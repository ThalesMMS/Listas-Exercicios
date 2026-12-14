---
name: explainer-qa-release
description: Use esta skill como gate final antes de entregar alterações em sessões, listas, guias, questões ou tópicos Explainer.
---

# QA and Release Skill

Use esta skill antes de entregar qualquer conteúdo alterado ou novo.

## Objetivo

Garantir que o conteúdo funcione localmente, preserve o estilo e não quebre a experiência didática.

## QA funcional

Abra a página relevante:

- hub: `index.html`;
- questão/subsessão: `question.html?q=<id>`;
- legado TP4: `section.html?s=<id>` quando aplicável.

Verifique:

- a página abre via `file://`;
- todos os arquivos aparecem na ordem esperada;
- todos os passos renderizam;
- setas `←` / `→` funcionam;
- espaço reproduz/pausa;
- `Home` reinicia;
- abas trocam de parte;
- não há erro no console.

## QA de manifesto

- O arquivo novo está em `js/manifest.js`.
- O helper carrega antes dos módulos que o usam.
- A ordem dos itens no manifesto corresponde à ordem desejada no hub.
- Não há caminho quebrado, acento inesperado, maiúscula divergente ou arquivo órfão.

## QA visual

- Tema escuro e claro funcionam.
- Não há cores hard-coded quebrando o tema.
- SVG não corta labels/setas.
- Canvas tem `bounds` adequado.
- Tabelas não estouram a tela sem scroll.
- Em mobile, o layout em coluna continua legível.
- O elemento ativo em cada passo é claro.

## QA didático

- Cada passo ensina uma ideia.
- O visual e o `body` falam do mesmo estado.
- Não há salto lógico sem explicação.
- O último passo dá resposta, síntese ou checklist.
- Erros comuns relevantes aparecem.
- O texto explica o porquê, não apenas o que.

## QA específico para questões

- `statement` contém o enunciado completo.
- O enunciado permanece visível no topo enquanto o stepper muda.
- Nenhuma premissa essencial aparece apenas em um step.
- O canvas/visual didático não substitui o enunciado.
- Há resposta final clara.
- Subitens do enunciado estão todos resolvidos.

## QA de código

- IIFE com `"use strict"`.
- Sem ES modules.
- Sem `fetch`.
- Sem dependências externas.
- Texto dinâmico escapado.
- Helpers aceitam `opts` opcionais.
- Sem estado global desnecessário.
- Sem concatenação ilegível para trechos longos quando um helper seria melhor.

## QA de entrega

Ao entregar no chat ou PR:

- diga quais arquivos mudaram;
- diga quais itens novos foram adicionados ao manifesto;
- diga como abrir/testar;
- mencione qualquer limitação real que não foi resolvida;
- não prometa trabalho posterior.
