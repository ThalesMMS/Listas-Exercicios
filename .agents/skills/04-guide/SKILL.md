---
name: explainer-guide
description: Use esta skill para criar ou modificar guias conceituais no estilo Guia-de-Compiladores, com tópicos curtos, visuais progressivos e síntese final.
---

# Guide Skill

Use esta skill para guias de estudo conceituais integrados ao portal, como os módulos em `Guia-de-Compiladores/js/guias/`.

## Objetivo

Criar tópicos que ensinam conceitos centrais sem exigir enunciado de exercício. Um guia deve explicar “o que é”, “por que existe”, “como usar” e “onde aparecem os erros”.

## Estrutura de um guia

```js
(function () {
  "use strict";
  var EX = window.EX;
  var C = EX.Compilers;
  var G = EX.GuiaC;

  function build() {
    return [
      C.domStep("Motivação", "<p>...</p>", "..."),
      { title: "Visual", body: "<p>...</p>", visual: { type: "svg", draw: function (svg) {} } },
      C.domStep("Resumo", "<p>...</p>", "<div class='ex-callout tip'>...</div>"),
    ];
  }

  EX.registry.add({
    id: "cXX-topico",
    num: "XX",
    subject: "Compiladores",
    section: "Análise Semântica",
    title: "Título do guia",
    type: "conceitual",
    hubDesc: "Resumo curto do guia.",
    statement: "Entenda ...",
    parts: [{ label: "Guia", build: build }],
  });
})();
```

## Padrão de sequência

Para guias conceituais, use preferencialmente:

1. **Motivação**: que problema o conceito resolve?
2. **Definição**: termo formal em linguagem precisa.
3. **Modelo visual**: diagrama ou tabela que torna a definição concreta.
4. **Exemplo mínimo**: uma instância pequena.
5. **Variação/armadilha**: caso que confunde alunos.
6. **Aplicação**: como aparece em compiladores/provas/código.
7. **Resumo**: em uma frase ou checklist.

## Helpers úteis

- `C.domStep(title, body, html)` para conteúdo DOM.
- `C.codeStep({ title, body, code, active, lang })` para código.
- `C.tableStep({ title, body, headers, rows, activeRow })` para tabelas.
- `C.box(svg, ...)`, `C.flow(svg, ...)`, `C.classTree(svg, ...)`, `C.heap(svg, ...)` para diagramas.
- `G.grammar(lines)` e `G.gstep(title, body, lines)` para gramáticas.
- `G.COOL` para hierarquia COOL compartilhada.

## Estilo conceitual

Um guia não deve virar apostila textual longa. A densidade ideal é:

- 1 conceito por passo;
- 1 visual por ideia complexa;
- corpo lateral curto;
- exemplos concretos com símbolos reais (`O,M,C ⊢ e:T`, `$fp`, `SELF_TYPE_C`, `LUB(A,B)`);
- callout final com “Em uma frase”.

## Visualizações recomendadas por tópico

- **Lexical/parsing**: fitas, autômatos, tabelas FIRST/FOLLOW, parsing table.
- **Tipagem**: proof tree, ambiente, árvore de herança, tabela de conformidade.
- **Semântica operacional**: ambiente/store, sequência de avaliação, before/after.
- **Geração de código**: frame, pilha, registradores, object layout.
- **Otimização**: CFG, tabela de fluxo de dados, in/out, worklist.
- **GC/memória**: heap linear, roots, marcação, liberação.

## `statement` de guia

O `statement` deve ser um objetivo didático, não um enunciado de exercício:

```js
statement: "Entenda como ambientes de tipos passam contexto de cima para baixo e tipos sobem pela AST."
```

## Integração ao manifesto

Adicione o novo arquivo na seção temática correta de `js/manifest.js` para controlar a ordem no hub.

```js
// Análise Semântica
"js/guias/c08-escopo.js",
"js/guias/c09-regras-tipo.js",
"js/guias/cXX-novo-topico.js",
```

## Relação com listas

Guias devem funcionar como material de apoio para questões. Ao criar guia novo:

- use terminologia compatível com as listas;
- pense em quais questões se beneficiariam dele;
- se houver mecanismo de relacionados, atualize o mapeamento compartilhado quando aplicável.

## Checklist

- [ ] O guia tem objetivo claro no `statement`.
- [ ] O primeiro passo motiva, não despeja definição isolada.
- [ ] Há exemplo concreto.
- [ ] Há visual para estrutura complexa.
- [ ] Há passo final de síntese.
- [ ] O arquivo está no manifesto.
- [ ] O guia usa helpers existentes.
